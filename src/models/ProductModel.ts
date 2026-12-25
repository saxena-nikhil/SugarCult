import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './config';
import { FIELD_LIMITS, SEED_PRODUCTS, slugify } from './constants';
import type { Product, ProductInput, ProductStatus } from './types';

function mapDocToProduct(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    name: String(data.name || ''),
    slug: String(data.slug || id),
    category: (data.category as Product['category']) || 'sweets',
    description: String(data.description || ''),
    shortNote: typeof data.shortNote === 'string' ? data.shortNote : '',
    price: Number(data.price || 0),
    compareAtPrice:
      typeof data.compareAtPrice === 'number' ? data.compareAtPrice : undefined,
    stock: Number(data.stock || 0),
    status: (data.status as ProductStatus) || 'draft',
    badge: typeof data.badge === 'string' ? data.badge : '',
    featured: Boolean(data.featured),
    bestseller: Boolean(data.bestseller),
    newArrival: Boolean(data.newArrival),
    images: Array.isArray(data.images) ? data.images.map(String) : [],
    options: Array.isArray(data.options)
      ? data.options.map((o) => {
          const obj = o as Record<string, unknown>;
          return {
            label: String(obj.label || 'Standard'),
            priceDelta: Number(obj.priceDelta || 0),
            stock: Number(obj.stock || 0),
          };
        })
      : [],
    ingredients: typeof data.ingredients === 'string' ? data.ingredients : '',
    shelfLife: typeof data.shelfLife === 'string' ? data.shelfLife : '',
    weightLabel: typeof data.weightLabel === 'string' ? data.weightLabel : '',
    createdBy: String(data.createdBy || ''),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function sanitizeProductInput(input: ProductInput): ProductInput {
  const cleanName = input.name.trim().slice(0, FIELD_LIMITS.nameMax);
  const cleanSlug = slugify(input.slug || cleanName).slice(0, FIELD_LIMITS.nameMax);
  const cleanDesc = input.description.trim().slice(0, FIELD_LIMITS.descriptionMax);
  const cleanImages = input.images
    .map((u) => u.trim().slice(0, 500))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.maxImages);
  const cleanOptions = input.options
    .map((o) => ({
      label: o.label.trim().slice(0, 60),
      priceDelta: Math.round(Number(o.priceDelta) || 0),
      stock: Math.max(0, Math.floor(Number(o.stock) || 0)),
    }))
    .filter((o) => o.label.length > 0)
    .slice(0, FIELD_LIMITS.maxOptions);

  if (cleanName.length < FIELD_LIMITS.nameMin) {
    throw new Error('Product name must be at least 2 characters.');
  }
  if (!FIELD_LIMITS.slugPattern.test(cleanSlug)) {
    throw new Error('Slug must use only lowercase letters, numbers, and hyphens.');
  }
  if (cleanDesc.length < FIELD_LIMITS.descriptionMin) {
    throw new Error('Description must be at least 10 characters.');
  }
  if (cleanImages.length === 0) {
    throw new Error('At least one product image URL is required.');
  }
  if (input.price < 0 || Number.isNaN(input.price)) {
    throw new Error('Price must be a valid non-negative number.');
  }

  const sanitized: ProductInput = {
    name: cleanName,
    slug: cleanSlug,
    category: input.category,
    description: cleanDesc,
    shortNote: (input.shortNote || '').trim().slice(0, FIELD_LIMITS.shortNoteMax),
    price: Math.round(input.price),
    stock: Math.max(0, Math.floor(input.stock)),
    status: input.status,
    badge: (input.badge || '').trim().slice(0, FIELD_LIMITS.badgeMax),
    featured: Boolean(input.featured),
    bestseller: Boolean(input.bestseller),
    newArrival: Boolean(input.newArrival),
    images: cleanImages,
    options: cleanOptions,
    ingredients: (input.ingredients || '').trim().slice(0, FIELD_LIMITS.ingredientsMax),
    shelfLife: (input.shelfLife || '').trim().slice(0, FIELD_LIMITS.shelfLifeMax),
    weightLabel: (input.weightLabel || '').trim().slice(0, FIELD_LIMITS.weightLabelMax),
  };

  if (typeof input.compareAtPrice === 'number' && input.compareAtPrice > 0) {
    sanitized.compareAtPrice = Math.round(input.compareAtPrice);
  }
  return sanitized;
}

class ProductModelImpl {
  async listPublished(maxCount = 50): Promise<{ products: Product[]; usingPreview: boolean }> {
    const path = 'products';
    try {
      const q = query(
        collection(db, path),
        where('status', '==', 'published'),
        limit(maxCount)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        return {
          products: SEED_PRODUCTS.map((p) => ({ ...p })),
          usingPreview: true,
        };
      }
      const list = snap.docs.map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>));
      return { products: list, usingPreview: false };
    } catch (error) {
      console.warn('Falling back to storefront catalog preview:', error);
      return {
        products: SEED_PRODUCTS.map((p) => ({ ...p })),
        usingPreview: true,
      };
    }
  }

  async getById(productId: string): Promise<Product | null> {
    if (!productId || !FIELD_LIMITS.idPattern.test(productId)) {
      return null;
    }
    try {
      const snap = await getDoc(doc(db, 'products', productId));
      if (snap.exists()) {
        return mapDocToProduct(snap.id, snap.data() as Record<string, unknown>);
      }
    } catch {
      // Fall through to preview catalog lookup
    }
    const fallback = SEED_PRODUCTS.find((p) => p.id === productId || p.slug === productId);
    return fallback ? { ...fallback } : null;
  }

  async listAllAdmin(maxCount = 100): Promise<Product[]> {
    const path = 'products';
    try {
      const q = query(collection(db, path), limit(maxCount));
      const snap = await getDocs(q);
      return snap.docs.map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  async create(input: ProductInput): Promise<Product> {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in as an admin to add products.');
    const data = sanitizeProductInput(input);
    const id = `${data.slug}-${Date.now().toString(36)}`.slice(0, 120);
    const path = `products/${id}`;
    try {
      await setDoc(doc(db, 'products', id), {
        ...data,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id, ...data, createdBy: uid };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  async update(id: string, input: ProductInput): Promise<void> {
    if (!id || !FIELD_LIMITS.idPattern.test(id)) {
      throw new Error('Invalid product ID.');
    }
    const data = sanitizeProductInput(input);
    const path = `products/${id}`;
    try {
      await updateDoc(doc(db, 'products', id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async updateStatus(id: string, status: ProductStatus): Promise<void> {
    if (!id || !FIELD_LIMITS.idPattern.test(id)) {
      throw new Error('Invalid product ID.');
    }
    const path = `products/${id}`;
    try {
      await updateDoc(doc(db, 'products', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async remove(id: string): Promise<void> {
    if (!id || !FIELD_LIMITS.idPattern.test(id)) {
      throw new Error('Invalid product ID.');
    }
    const path = `products/${id}`;
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  async seedStarterCatalog(): Promise<number> {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in as an admin to seed products.');
    try {
      const batch = writeBatch(db);
      for (const item of SEED_PRODUCTS) {
        const { id, ...rest } = item;
        const payload: Record<string, unknown> = {
          ...rest,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (typeof payload.compareAtPrice !== 'number') {
          delete payload.compareAtPrice;
        }
        batch.set(doc(db, 'products', id), payload);
      }
      batch.set(doc(db, 'meta', 'seed'), {
        seeded: true,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return SEED_PRODUCTS.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }

  async seedMissingStarterProducts(existingIds: Set<string>): Promise<number> {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in as an admin to add starter products.');
    const missing = SEED_PRODUCTS.filter((item) => !existingIds.has(item.id));
    if (!missing.length) return 0;
    try {
      const batch = writeBatch(db);
      for (const item of missing) {
        const { id, ...rest } = item;
        const payload: Record<string, unknown> = {
          ...rest,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (typeof payload.compareAtPrice !== 'number') {
          delete payload.compareAtPrice;
        }
        batch.set(doc(db, 'products', id), payload);
      }
      await batch.commit();
      return missing.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }
}

export const ProductModel = new ProductModelImpl();
