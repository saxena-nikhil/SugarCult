import 'dotenv/config';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

interface AuthenticatedRequest extends Request {
  authUser?: {
    uid: string;
    email?: string;
    emailVerified: boolean;
  };
}

interface JwkKey {
  kid: string;
  kty: string;
  n: string;
  e: string;
  alg?: string;
  use?: string;
}

let cachedJwks: { keys: JwkKey[]; expiresAt: number } | null = null;

async function getFirebasePublicKeys(): Promise<JwkKey[]> {
  const now = Date.now();
  if (cachedJwks && now < cachedJwks.expiresAt) {
    return cachedJwks.keys;
  }
  const res = await fetch(FIREBASE_JWKS_URL);
  if (!res.ok) {
    throw new Error('Unable to fetch token signing keys.');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Math.min(Number(maxAgeMatch[1]) * 1000, 6 * 3600 * 1000) : 3600 * 1000;
  const body = (await res.json()) as { keys?: JwkKey[] };
  if (!Array.isArray(body.keys)) {
    throw new Error('Invalid signing key response.');
  }
  cachedJwks = { keys: body.keys, expiresAt: now + ttlMs };
  return body.keys;
}

function decodeJwtPart(segment: string): Record<string, unknown> {
  const json = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(json) as Record<string, unknown>;
}

async function verifyFirebaseIdToken(token: string): Promise<{
  uid: string;
  email?: string;
  emailVerified: boolean;
}> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed token.');
  }
  const [headerSeg, payloadSeg, sigSeg] = parts;
  const header = decodeJwtPart(headerSeg);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string') {
    throw new Error('Unsupported token algorithm.');
  }

  const keys = await getFirebasePublicKeys();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    throw new Error('Unknown token key.');
  }

  const publicKey = crypto.createPublicKey({
    key: jwk as unknown as crypto.JsonWebKey,
    format: 'jwk',
  });
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerSeg}.${payloadSeg}`);
  verifier.end();

  const signature = Buffer.from(sigSeg, 'base64url');
  if (!verifier.verify(publicKey, signature)) {
    throw new Error('Invalid token signature.');
  }

  const payload = decodeJwtPart(payloadSeg);
  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;

  if (payload.iss !== expectedIssuer) {
    throw new Error('Invalid token issuer.');
  }
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Invalid token audience.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Token expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Invalid token timestamp.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub) {
    throw new Error('Invalid token subject.');
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : undefined,
    emailVerified: payload.email_verified === true,
  };
}

async function requireVerifiedUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token missing.' });
    return;
  }
  try {
    const user = await verifyFirebaseIdToken(token);
    if (!user.emailVerified) {
      res.status(403).json({ error: 'Please verify your email address before paying.' });
      return;
    }
    req.authUser = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
  }
}

function getRazorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  return {
    keyId,
    keySecret,
    webhookSecret,
    configured: Boolean(keyId && keySecret),
  };
}

function timingSafeHexEqual(expectedHex: string, actualHex: string): boolean {
  if (!/^[0-9a-f]+$/i.test(expectedHex) || !/^[0-9a-f]+$/i.test(actualHex)) {
    return false;
  }
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), 'hex');
  const actualBuf = Buffer.from(actualHex.toLowerCase(), 'hex');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'https://www.sugarcult.in',
    'https://sugarcult.in',
    'https://saxena-nikhil.github.io',
  ]);
  const appUrl = (process.env.APP_URL || '').trim();
  if (appUrl) {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      // Ignore invalid APP_URL
    }
  }
  if (!IS_PROD) {
    origins.add(`http://localhost:${PORT}`);
    origins.add(`http://127.0.0.1:${PORT}`);
  }
  return origins;
}

const SAFE_ID_PATTERN = /^[A-Za-z0-9_-]{3,64}$/;
const RAZORPAY_ID_PATTERN = /^(order|pay)_[A-Za-z0-9]{6,40}$/;

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const allowedOrigins = getAllowedOrigins();

  // Strict CORS allowlist for split GitHub Pages frontend -> backend API calls
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Webhook MUST be mounted before express.json() so HMAC verifies raw body bytes
  app.post(
    '/api/payments/razorpay/webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    (req: Request, res: Response) => {
      const { webhookSecret } = getRazorpayConfig();
      if (!webhookSecret) {
        res.status(503).json({ error: 'Webhook secret not configured.' });
        return;
      }
      const signatureHeader = req.headers['x-razorpay-signature'];
      const signature = typeof signatureHeader === 'string' ? signatureHeader.trim() : '';
      if (!signature || !Buffer.isBuffer(req.body)) {
        res.status(400).json({ error: 'Invalid webhook payload.' });
        return;
      }

      const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(req.body)
        .digest('hex');

      if (!timingSafeHexEqual(expected, signature)) {
        res.status(401).json({ error: 'Invalid webhook signature.' });
        return;
      }

      try {
        const event = JSON.parse(req.body.toString('utf8')) as {
          event?: string;
        };
        if (event.event === 'payment.captured' || event.event === 'payment.failed') {
          console.info(`Razorpay webhook verified: ${event.event}`);
        }
      } catch {
        res.status(400).json({ error: 'Malformed webhook JSON.' });
        return;
      }

      res.status(200).json({ received: true });
    }
  );

  app.use('/api', express.json({ limit: '64kb' }));

  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const { keyId, configured } = getRazorpayConfig();
    res.json({
      provider: 'razorpay',
      configured,
      keyId: configured ? keyId : null,
    });
  });

  app.post(
    '/api/payments/razorpay/create-order',
    requireVerifiedUser,
    async (req: AuthenticatedRequest, res: Response) => {
      const { keyId, keySecret, configured } = getRazorpayConfig();
      if (!configured) {
        res.status(503).json({
          error:
            'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server environment secrets.',
        });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const amountInr = Number(body.amountInr);
      const receipt = typeof body.receipt === 'string' ? body.receipt.trim() : '';

      if (!Number.isFinite(amountInr) || amountInr < 1 || amountInr > 1000000) {
        res.status(400).json({ error: 'Invalid order amount.' });
        return;
      }
      if (!SAFE_ID_PATTERN.test(receipt)) {
        res.status(400).json({ error: 'Invalid receipt reference.' });
        return;
      }

      const amountPaise = Math.round(amountInr * 100);
      const authToken = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

      try {
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: 'INR',
            receipt,
            notes: {
              customerUid: req.authUser?.uid || '',
              store: 'SugarCult',
            },
          }),
        });

        const data = (await rzpRes.json().catch(() => null)) as {
          id?: string;
          amount?: number;
          currency?: string;
          error?: { description?: string };
        } | null;

        if (!rzpRes.ok || !data?.id) {
          res.status(502).json({
            error: data?.error?.description || 'Could not create payment order with Razorpay.',
          });
          return;
        }

        res.json({
          orderId: data.id,
          amount: data.amount ?? amountPaise,
          currency: data.currency ?? 'INR',
          keyId,
        });
      } catch {
        res.status(502).json({ error: 'Unable to reach Razorpay right now. Please try again.' });
      }
    }
  );

  app.post(
    '/api/payments/razorpay/verify',
    requireVerifiedUser,
    async (req: AuthenticatedRequest, res: Response) => {
      const { keyId, keySecret, configured } = getRazorpayConfig();
      if (!configured) {
        res.status(503).json({ error: 'Razorpay is not configured on the server.' });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const razorpayOrderId =
        typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
      const razorpayPaymentId =
        typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
      const razorpaySignature =
        typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

      if (
        !RAZORPAY_ID_PATTERN.test(razorpayOrderId) ||
        !RAZORPAY_ID_PATTERN.test(razorpayPaymentId) ||
        !/^[0-9a-f]{64}$/i.test(razorpaySignature)
      ) {
        res.status(400).json({ error: 'Invalid payment verification parameters.' });
        return;
      }

      const expected = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (!timingSafeHexEqual(expected, razorpaySignature)) {
        res.status(400).json({ error: 'Payment signature verification failed.' });
        return;
      }

      // Cross-check payment status with Razorpay API before confirming
      const authToken = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      try {
        const payRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`, {
          headers: { Authorization: `Basic ${authToken}` },
        });
        if (!payRes.ok) {
          res.status(502).json({ error: 'Could not confirm payment status with Razorpay.' });
          return;
        }
        const payment = (await payRes.json()) as {
          status?: string;
          order_id?: string;
          currency?: string;
        };
        if (
          payment.order_id !== razorpayOrderId ||
          payment.currency !== 'INR' ||
          (payment.status !== 'captured' && payment.status !== 'authorized')
        ) {
          res.status(400).json({ error: 'Payment has not been completed yet.' });
          return;
        }
      } catch {
        res.status(502).json({ error: 'Unable to verify payment status right now.' });
        return;
      }

      const shortRef = razorpayPaymentId.replace(/[^A-Za-z0-9]/g, '').slice(-10).toUpperCase();
      res.json({
        verified: true,
        paymentId: razorpayPaymentId,
        orderId: razorpayOrderId,
        paymentRef: `RZP-${shortRef}`,
      });
    }
  );

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { extensions: ['html'] }));
      app.get('*', (req: Request, res: Response) => {
        const cleanPath = req.path.replace(/^\/+/, '');
        const candidate = path.resolve(distDir, cleanPath || 'index.html');
        if (
          candidate.startsWith(distDir + path.sep) &&
          fs.existsSync(candidate) &&
          fs.statSync(candidate).isFile()
        ) {
          res.sendFile(candidate);
          return;
        }
        res.status(404).sendFile(path.resolve(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    const { configured } = getRazorpayConfig();
    console.info(
      `SugarCult server running on port ${PORT} (Razorpay: ${configured ? 'configured' : 'awaiting keys'})`
    );
  });
}

void startServer();
