# MOFF 서버 요청 목록

관리자 경로는 ADMIN 역할이 필요합니다.

## server/google-sign-in-routes.ts

- GET /api/auth/google
- GET /api/auth/google/callback

## server/flower-shop-server.ts

- GET /health

## server/routes/profile-and-address-routes.ts

- PATCH /api/me
- GET /api/addresses
- POST /api/addresses
- DELETE /api/addresses/:id
## server/routes/catalog-and-size-management-routes.ts

- GET /api/sizes
- PUT /api/admin/sizes/:size
- GET /api/admin/catalog
- POST /api/admin/catalog
- PATCH /api/admin/catalog/:id
## server/routes/order-management-routes.ts

- GET /api/admin/orders
- PATCH /api/admin/orders/:id/status
## server/routes/faq-and-inquiry-routes.ts

- GET /api/faqs
- PUT /api/admin/faqs/:id
- DELETE /api/admin/faqs/:id
- GET /api/inquiries
- POST /api/inquiries
- PATCH /api/admin/inquiries/:id/answer

## server/routes/saved-design-routes.ts

- POST /api/designs/quote
- POST /api/designs/:id/duplicate
- GET /api/designs
- POST /api/designs
- PUT /api/designs/:id
- POST /api/designs/bulk-delete
- DELETE /api/designs/:id

## server/routes/shopping-cart-routes.ts

- PATCH /api/cart/:id
- GET /api/cart
- POST /api/cart/bulk
- POST /api/cart
- DELETE /api/cart/:id

## server/routes/order-and-payment-routes.ts

- GET /api/orders
- POST /api/orders
- POST /api/orders/:id/cancel

## server/routes/account-and-catalog-routes.ts

- GET /api/health
- GET /api/catalog
- GET /api/me
- POST /api/register
- POST /api/login
- POST /api/logout

