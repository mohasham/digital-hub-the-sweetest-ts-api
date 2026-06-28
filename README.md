# The Sweetest API

## a. Project Description

**The Sweetest API** is a backend REST API for an online dessert/bakery ordering system. It supports two types of users — customers and admins — and models a full e-commerce flow: customers browse a product catalog (categories, types, and customization options like chocolate, size, and toppings), build customized items, add them to a cart, check out into a real order, and leave reviews on items they've purchased. Admins manage the entire catalog and oversee orders.

Key design features:
- Server-side price calculation (never trusts client-supplied prices)
- JWT-based authentication with role separation (customer vs admin)
- Soft delete + restore on every resource (no data is ever permanently lost by accident)
- Audit tracking (`created_by` / `last_modified_by`) on all admin-managed catalog tables
- Purchase-gated reviews (a customer can only review an item from a completed order they own)

---

## b. Setup Instructions

### Prerequisites
- Node.js (v18+)
- pnpm
- MongoDB (running locally, or a MongoDB Atlas cluster)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd the-sweetest-api
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017
MONGO_DB=the_sweetest_v2
JWT_SECRET=your_super_secret_key_change_this
```

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on |
| `MONGO_URI` | MongoDB connection string (local or Atlas) |
| `MONGO_DB` | Database name |
| `JWT_SECRET` | Secret used to sign/verify JWTs — **required**, the app refuses to start without it |

For **MongoDB Atlas**, replace `MONGO_URI` with your Atlas connection string:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net
```

### 4. Run the dev server
```bash
pnpm dev
```
Server starts at `http://localhost:3000`.

### 5. Seed the database (recommended for testing)

```bash
pnpm seed
```

This creates (or reuses, if already present):
- An admin account (`admin@sweetest.com` / `admin123`)
- A customer account (`sara@example.com` / `123456`)
- One category, one chocolate, one size, one topping, and one type
- **Ready-to-use JWT tokens** for both the admin and customer, printed directly to the console — copy these into Postman to start testing immediately, no login request required

The script is safe to re-run — catalog records are upserted, and users are only created if they don't already exist, so re-running it never creates duplicates.

### 6. Build for production
```bash
pnpm build
pnpm start
```

### 7. Run tests
```bash
pnpm test
```

---

## c. API Endpoints List

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Customer self-registration |
| POST | `/api/auth/login` | Customer login |
| POST | `/api/auth/admin/login` | Admin login |
| POST | `/api/auth/admin/create` | Create a new admin (admin-only) |

### Categories / Chocolates / Sizes / Toppings / Types
(public read, admin-only write — identical pattern for all five resources)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/<resource>` | List all active records |
| GET | `/api/<resource>/trash/all` | List soft-deleted records (admin only) |
| GET | `/api/<resource>/:id` | Get one record |
| POST | `/api/<resource>` | Create (admin only) |
| PUT | `/api/<resource>/:id` | Update (admin only) |
| DELETE | `/api/<resource>/:id` | Soft delete (admin only) |
| PATCH | `/api/<resource>/:id/restore` | Restore (admin only) |

Where `<resource>` is one of: `categories`, `chocolates`, `sizes`, `toppings`, `types`.

### Items (Cart)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/items` | List items (logged-in) |
| GET | `/api/items/trash/all` | List soft-deleted items (admin only) |
| GET | `/api/items/:id` | Get one item |
| POST | `/api/items` | Add item to cart (price calculated server-side) |
| PUT | `/api/items/:id` | Update item |
| DELETE | `/api/items/:id` | Soft delete (remove from cart) |
| PATCH | `/api/items/:id/restore` | Restore item |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | List all orders (admin only) |
| GET | `/api/orders/trash/all` | List soft-deleted orders (admin only) |
| GET | `/api/orders/:id` | Get one order |
| POST | `/api/orders/checkout` | Convert cart into a real order |
| PUT | `/api/orders/:id` | Update order status (admin only) |
| DELETE | `/api/orders/:id` | Soft delete (admin only) |
| PATCH | `/api/orders/:id/restore` | Restore order (admin only) |

### Reviews
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reviews` | List reviews (public) |
| GET | `/api/reviews/trash/all` | List soft-deleted reviews (admin only) |
| GET | `/api/reviews/:id` | Get one review |
| POST | `/api/reviews` | Create review (must own item from a completed order) |
| PUT | `/api/reviews/:id` | Update review text |
| DELETE | `/api/reviews/:id` | Soft delete |
| PATCH | `/api/reviews/:id/restore` | Restore review |

---

## d. Technologies Used

- **Runtime:** Node.js
- **Language:** TypeScript (ESM)
- **Framework:** Express
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Tokens (jsonwebtoken)
- **Password Hashing:** bcryptjs
- **Validation:** Zod
- **Package Manager:** pnpm
- **Dev Runner:** tsx
- **Testing:** Vitest + Supertest
- **Rate Limiting:** express-rate-limit

---

## Project Structure

```
the-sweetest-api/
├── src/
│   ├── config/
│   │   └── db.ts                  # MongoDB connection
│   ├── controllers/                # Request handlers for every resource
│   ├── middlewares/
│   │   ├── auth.middleware.ts      # verifyToken, requireAdmin
│   │   ├── rateLimiter.ts          # rate limiting on auth routes
│   │   └── errorHandler.ts
│   ├── models/                     # Mongoose schemas (one per table)
│   ├── routes/                     # Express routers, one per resource
│   ├── validators/                 # Zod schemas for request validation
│   ├── utils/
│   │   ├── auditPlugin.ts          # softDelete / restore / updateWithUser (admin-tracked tables)
│   │   └── softDeletePlugin.ts     # softDelete / restore (items, reviews)
│   ├── tests/
│   ├── seed.ts                     # Database seed script (sample data + ready tokens)
│   ├── app.ts                      # Express app + route registration
│   └── server.ts                   # Entry point — connects DB, starts server
├── .env
├── .gitignore
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── README.md
```

---

## Data Model Overview

| Table | Purpose | Notes |
|---|---|---|
| `users` | Customers and admins | Distinguished by `role: 'customer' \| 'admin'`. Password hashed automatically on save. |
| `categories` | Top-level product groupings | Admin-managed |
| `types` | Specific products under a category | Admin-managed, has base price |
| `chocolates` | Chocolate flavor options | Admin-managed |
| `sizes` | Size options | Admin-managed |
| `toppings` | Topping options | Admin-managed |
| `orders` | A customer's checkout | Created via `/api/orders/checkout` |
| `items` | A customized product, in cart (`order_id: null`) or attached to an order | Price calculated server-side |
| `reviews` | Customer feedback on a purchased item | Only allowed if item belongs to a completed order |

All tables include `createdAt` / `updatedAt` (via Mongoose timestamps) and `deleted_at` (soft delete). Admin-managed tables also track `created_by` / `last_modified_by`.

---

## Typical Testing Flow

1. Run `pnpm seed` → copy the printed `admin_token` and `customer_token` into Postman
2. As customer: add an item to the cart (`POST /api/items`, using the seeded `type_id`)
3. As customer: checkout (`POST /api/orders/checkout`)
4. As admin: mark the order `completed` (`PUT /api/orders/:id`)
5. As customer: leave a review on the purchased item

---

## Security Notes

- Passwords are hashed with bcrypt automatically before saving (never stored in plain text)
- JWT secret is required — the app throws on startup if `JWT_SECRET` is missing
- Auth routes are rate-limited to slow down brute-force attempts
- All catalog-modifying routes require an admin token
- Item prices are always calculated server-side, never trusted from the client
- Reviews can only be created for items the user purchased, in a completed order

---

## License

ISC
