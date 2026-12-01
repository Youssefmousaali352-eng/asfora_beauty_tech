# Security Specification — Asfora beauty tech

## 1. Data Invariants
1. **Product Catalog Authority**: Only the verified store owner (`youssefmousaali352@gmail.com` with `email_verified == true`) can create, update, or delete documents in `/products/{productId}`. Public visitors may only read products.
2. **Product Schema Integrity**: Every product must include bounded string lengths, positive price (`> 0`), valid category (`clippers` | `dryers` | `irons`), valid stock status, bounded arrays (`variants`, `specs`, `boxContents`), immutable `ownerUid` matching `request.auth.uid`, and server-enforced `createdAt` / `updatedAt` timestamps (`request.time`).
3. **Order PII Isolation**: Customer orders in `/orders/{orderId}` contain PII (`customerName`, `phone`, `address`). Public visitors may only `create` a new order with initial status `'new'` and server timestamps. Only the verified store owner may `get`, `list`, `update`, or `delete` orders.
4. **Order Fulfillment Integrity**: Updating an order is restricted to the store owner and only `status` and `updatedAt` may change; `createdAt` and customer/line-item fields remain immutable.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Create**: Anonymous user attempts `create` on `/products/p1` -> `PERMISSION_DENIED`.
2. **Non-Admin Signed-In Product Create**: Random Google user (`attacker@gmail.com`) attempts `create` on `/products/p2` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email == 'youssefmousaali352@gmail.com'` and `email_verified == false` attempts `create` on `/products/p3` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field on Product Create**: Admin attempts `create` on `/products/p4` with an extra `{ isFeaturedHack: true }` field -> `PERMISSION_DENIED` (blocked by `hasOnly`).
5. **Negative / Zero Price Poisoning**: Admin attempts `create` on `/products/p5` with `price: -50` -> `PERMISSION_DENIED`.
6. **Oversized Image / String Poisoning**: Admin attempts `create` on `/products/p6` with `name` > 160 chars or `imageUrl` > 350,000 chars -> `PERMISSION_DENIED`.
7. **Invalid Document ID Poisoning**: Attempt `create` on `/products/bad$id!with*spaces` -> `PERMISSION_DENIED` (blocked by `isValidId`).
8. **Immutable Timestamp Tampering on Update**: Admin attempts `update` on `/products/p1` modifying `createdAt` -> `PERMISSION_DENIED`.
9. **Public Order PII Read / List Scraping**: Anonymous or non-owner user attempts `get` or `list` on `/orders` -> `PERMISSION_DENIED`.
10. **Order Status Bypass on Create**: Customer submits an order with `status: 'completed'` instead of `'new'` -> `PERMISSION_DENIED`.
11. **Order Invalid Phone Pattern**: Customer submits an order with `phone: 'not-a-phone'` -> `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Attacker attempts `create` on `/admins/<uid>` -> `PERMISSION_DENIED`.
