# www.SugarCult.com Firestore Security Specification

## 1. Data Invariants
1. Products may be read publicly ONLY when `status == 'published'`. Drafts and unpublished items are strictly admin-only.
2. Only verified admins (`isAdmin()`) may create, update, or delete products.
3. Orders contain delivery PII (`customerEmail`, `customerPhone`, `addressLine`, `postalCode`). Reads (`get` and `list`) are strictly restricted to the owning `customerUid` or `isAdmin()`.
4. Orders MUST NEVER contain raw payment credentials (card number, CVV, PIN, expiry). Only `paymentMethod`, `paymentStatus`, and masked `paymentRef` are permitted via strict `hasOnly(...)` allowlists.
5. Order creation requires verified authentication (`email_verified == true`), matching `customerUid == request.auth.uid`, valid bounded line items (`1 <= items.size() <= 30`), consistent math (`total >= 0`, `subtotal >= 0`, `discount >= 0`, `deliveryFee >= 0`), and initial `orderStatus == 'confirmed'`.
6. Only `isAdmin()` may update orders, and only `orderStatus`, `paymentStatus`, and `updatedAt` may change.
7. Timestamps (`createdAt`, `updatedAt`) MUST equal `request.time`.
8. Document IDs MUST match `^[a-zA-Z0-9_-]+$` and be `<= 128` characters.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated user attempting `create` on `/products/p1`.
2. Non-admin signed-in user attempting `update` on `/products/p1` to change price.
3. Spoofed unverified email token matching admin email attempting `delete` on `/products/p1`.
4. Unauthenticated user attempting `list` on `/products` without filtering `status == 'published'`.
5. Customer creating an order with `customerUid` set to another user's UID.
6. Customer creating an order with shadow field `cardNumber: "4111111111111111"`.
7. Customer attempting `get` on another user's order `/orders/ord_other`.
8. Customer attempting `list` on `/orders` without filtering `customerUid == request.auth.uid`.
9. Customer attempting `update` on their own order to set `paymentStatus: 'paid'`.
10. Admin attempting `update` on `/orders/ord_1` with spoofed `total: 0` (outside allowed keys).
11. Signed-in user creating a product with `id` of 500 characters or invalid chars (`p$1`).
12. Signed-in user writing to `/admins/{uid}` to self-assign admin role.
