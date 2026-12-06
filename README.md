# CartAura — E-Commerce & Order Management System (MERN Stack Capstone)

**Selected Theme:** Theme 3 — *E-Commerce & Order Management System*  
**Tech Stack:** MongoDB · Express.js · React.js · Node.js (MERN)  
**Live Frontend:** https://cartaura-frontend.vercel.app  
**Live Backend API:** https://cartaura-backend.vercel.app/api/health  
**GitHub Repository:** https://github.com/Anshita-2006/capstone-back

CartAura is a complete, original full-stack online shopping and order management application where customers can browse curated products, search and filter by multiple attributes, manage persistent wishlists and shopping carts, apply promo codes, place orders, track live shipment milestones, print tax invoices, and publish verified product reviews—paired with an Admin Console for inventory, category, coupon, order, and revenue analytics management.

---

## Core & Meaningful Features Implemented

### Core Theme Requirements
- **User Authentication & Authorization:** Signup, login, logout using `bcryptjs` password hashing and JWT (HTTP-only cookies + `Authorization: Bearer` header), with role-based middleware (`customer` vs `admin`).
- **Product Listing & Category Management:** Full CRUD for Categories and Products with SKU uniqueness, slug generation, highlights, discount pricing, and stock tracking.
- **Product Search & Multi-Faceted Filters:** Real-time keyword/SKU search, category filter, brand filter, min/max price range, minimum star rating, in-stock-only toggle, sorting (`newest`, `bestseller`, `price_asc`, `price_desc`, `rating`), and pagination.
- **Persistent Shopping Cart & Wishlist:** Stored per user in MongoDB (`User.cart` & `User.wishlist`) with stock validation, quantity updates, and 1-click Move to Cart.
- **Checkout, Order Placement & Order History:** Saved shipping address book, new address validation, payment method selection (`UPI`, `CARD`, `COD`), server-side price & stock calculation, atomic stock decrement, and full order history.
- **Admin Product & Order Management:** Protected Admin Console (`/admin`) to create/edit/delete products and categories, filter customer orders, and transition order statuses.

### 4 Meaningful Features Beyond Minimum Requirements
1. **Promo Code & Coupon Engine (`Coupon` model):** Admin can create percentage or flat-amount coupons with minimum order thresholds, usage limits, and expiry dates; customers can validate and apply codes in Cart/Checkout with atomic redemption tracking.
2. **Verified Product Reviews & Auto-Aggregated Ratings (`Review` model):** Customers can submit, update, or delete star ratings (1–5) and written reviews. Orders are checked to award a `Verified Buyer` badge, and MongoDB aggregation automatically updates `Product.rating` and `Product.numReviews`.
3. **Live Order Tracking Timeline, Printable Invoice & Self-Service Cancellation:** Every order tracks a timestamped `statusHistory` pipeline (`Placed → Confirmed → Packed → Shipped → Out for Delivery → Delivered`), includes a print-ready Tax Invoice view, and allows customers to cancel `Placed`/`Confirmed` orders with automatic inventory restoration and refund status update.
4. **Admin Analytics Dashboard & Low-Stock Inventory Alerts:** Real-time MongoDB aggregations compute net revenue, active order counts, average order value, top-selling products, and low-stock alerts with a 1-click `+10 Stock` restock action.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, React Router v7, Tailwind CSS v4, Axios, Lucide Icons, Vite |
| **Backend** | Node.js, Express.js, Helmet, CORS, Express Rate Limit, Express Validator |
| **Database** | MongoDB with Mongoose ODM (`mongodb-memory-server` optional for offline local demos & tests) |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, HTTP-only Cookies, RBAC Middleware |

---

## Database Schema Overview (MongoDB / Mongoose)

1. **`User`** (`server/src/models/User.js`): `name`, `email` (unique), `password` (bcrypt hashed, `select: false`), `role` (`customer` | `admin`), `phone`, `addresses[]`, `cart[{ product, quantity }]`, `wishlist[ProductId]`.
2. **`Category`** (`server/src/models/Category.js`): `name` (unique), `slug` (unique), `description`, `accentColor`, `isActive`.
3. **`Product`** (`server/src/models/Product.js`): `name`, `slug`, `sku` (unique), `description`, `highlights[]`, `price`, `compareAtPrice`, `category` (ref `Category`), `brand`, `stock`, `lowStockThreshold`, `images[]`, `featured`, `rating`, `numReviews`, `soldCount`.
4. **`Review`** (`server/src/models/Review.js`): `product` (ref `Product`), `user` (ref `User`), `rating` (1–5), `title`, `comment`, `verifiedPurchase` (unique index on `{ product, user }`).
5. **`Coupon`** (`server/src/models/Coupon.js`): `code` (unique uppercase), `discountType` (`percentage` | `fixed`), `discountValue`, `minOrderAmount`, `maxDiscountAmount`, `expiresAt`, `usageLimit`, `usedCount`, `isActive`.
6. **`Order`** (`server/src/models/Order.js`): `orderNumber` (unique), `user` (ref `User`), `items[]`, `shippingAddress`, `paymentMethod` (`CARD` | `UPI` | `COD`), `paymentStatus`, `subtotal`, `discountAmount`, `couponCode`, `shippingFee`, `taxAmount`, `totalAmount`, `status`, `statusHistory[]`, `trackingNumber`, `estimatedDelivery`.

---

## RESTful API Endpoints

| Domain | Method & Endpoint | Access | Description |
| --- | --- | --- | --- |
| **Health** | `GET /api/health` | Public | API health check |
| **Auth** | `POST /api/auth/register` | Public | Register new customer account |
| **Auth** | `POST /api/auth/login` | Public | Authenticate & issue JWT + cookie |
| **Auth** | `POST /api/auth/logout` | Public | Clear session cookie |
| **Auth** | `GET /api/auth/me` | Auth | Fetch logged-in user profile |
| **Auth** | `PUT /api/auth/profile` | Auth | Update name & phone |
| **Auth** | `POST /api/auth/addresses` | Auth | Save shipping address |
| **Auth** | `DELETE /api/auth/addresses/:addressId` | Auth | Remove shipping address |
| **Categories** | `GET /api/categories` | Public | List categories with live product counts |
| **Categories** | `POST /api/categories` | Admin | Create category |
| **Categories** | `PUT /api/categories/:id` | Admin | Update category |
| **Categories** | `DELETE /api/categories/:id` | Admin | Delete category (guarded if products linked) |
| **Products** | `GET /api/products` | Public | Search, filter, sort, paginate products |
| **Products** | `GET /api/products/:idOrSlug` | Public | Get product details & reviews |
| **Products** | `POST /api/products` | Admin | Create product |
| **Products** | `PUT /api/products/:id` | Admin | Update product / stock |
| **Products** | `DELETE /api/products/:id` | Admin | Delete product & linked reviews |
| **Reviews** | `POST /api/products/:productId/reviews` | Auth | Create or update product review |
| **Reviews** | `DELETE /api/reviews/:id` | Owner/Admin | Delete review & recalculate rating |
| **Cart** | `GET /api/cart` | Auth | Fetch user cart with live totals |
| **Cart** | `POST /api/cart` | Auth | Add product to cart (stock-checked) |
| **Cart** | `PUT /api/cart/:productId` | Auth | Update item quantity |
| **Cart** | `DELETE /api/cart/:productId` | Auth | Remove item from cart |
| **Wishlist** | `GET /api/wishlist` | Auth | Get saved wishlist items |
| **Wishlist** | `POST /api/wishlist/:productId` | Auth | Toggle wishlist item |
| **Coupons** | `GET /api/coupons/active` | Public | List active promo codes |
| **Coupons** | `POST /api/coupons/validate` | Auth | Validate code & compute discount |
| **Coupons** | `GET/POST/PUT/DELETE /api/coupons` | Admin | Full coupon CRUD |
| **Orders** | `POST /api/orders` | Auth | Place order, validate stock & coupon, decrement stock |
| **Orders** | `GET /api/orders/my` | Auth | Get logged-in customer's orders |
| **Orders** | `GET /api/orders/:id` | Owner/Admin | Get order tracking & invoice details |
| **Orders** | `PATCH /api/orders/:id/cancel` | Owner/Admin | Cancel early-stage order & restore stock |
| **Orders** | `GET /api/orders` | Admin | List & filter all store orders |
| **Orders** | `PATCH /api/orders/:id/status` | Admin | Update order status & append history log |
| **Analytics** | `GET /api/orders/analytics/summary` | Admin | Revenue, top sellers & low-stock alerts |

---

## Authentication Flow & Key Engineering Decisions (Viva Notes)

1. **Authentication Flow:** On signup/login, passwords are verified with `bcrypt.compare`. The server signs a JWT (`{ id }`) with `JWT_SECRET` and delivers it both in an `httpOnly` cookie and JSON response (`token`). Frontend `axiosClient` attaches `Authorization: Bearer <token>`, and `protect` middleware validates the token and loads `req.user`. `authorize('admin')` enforces admin-only routes.
2. **Never Trust Client Prices or Stock:** When `POST /api/orders` runs, the server ignores any client-submitted prices, re-reads live product prices and stock from MongoDB, validates coupons server-side, and uses conditional atomic updates (`stock: { $gte: quantity }`) with rollback compensation if any line item runs out of stock mid-order.
3. **Validation on Both Layers:** Frontend forms enforce required fields, minimum lengths, and numeric bounds; backend routes run `express-validator` chains + Mongoose schema validation + centralized `errorHandler`.

---

## Setup & Running Locally

### Prerequisites
- Node.js v18+ and npm
- MongoDB Atlas URI (or local MongoDB). *Note: If `USE_IN_MEMORY_DB=true` is set in `server/.env`, the server automatically boots a local in-memory MongoDB instance and seeds sample data for instant testing.*

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example env files:
- `server/.env.example` → `server/.env` (set `MONGO_URI` and `JWT_SECRET`, or keep `USE_IN_MEMORY_DB=true` for zero-setup local demo)
- `client/.env.example` → `client/.env`

### 3. Seed Sample Data (Optional when using persistent MongoDB)
```bash
npm run seed
```

### 4. Run Backend & Frontend
Terminal 1 (Backend on `http://localhost:5000`):
```bash
npm run dev:server
```

Terminal 2 (Frontend on `http://localhost:5173`):
```bash
npm run dev:client
```

### 5. Run Automated Backend Integration Tests
```bash
npm run test:server
```

### Demo Credentials
- **Admin:** `admin@cartaura.com` / `Admin@123`
- **Customer:** `customer@cartaura.com` / `Customer@123`
- **Promo Codes:** `WELCOME15` (15% off above ₹1,500) · `FLAT500` (₹500 off above ₹3,500)

---

## Deployment Guide

1. **Database:** Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy your `MONGO_URI`.
2. **Backend (Render / Railway):**
   - Deploy the `server/` directory (`buildCommand: npm install`, `startCommand: npm start`).
   - Set env vars: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://your-frontend.vercel.app`, `USE_IN_MEMORY_DB=false`.
   - Seed your Atlas database once via `MONGO_URI=<your-uri> node server/src/seed/seedData.js`.
3. **Frontend (Vercel):**
   - Import the repo in Vercel with Root Directory set to `client`.
   - `client/vercel.json` handles SPA routing rewrites.
   - Set env var `VITE_API_URL=https://your-backend-url.onrender.com/api`.
