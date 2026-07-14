# Fullstack Ecommerce (MERN + eSewa)

React/Vite/Tailwind frontend + Node/Express/MongoDB (ESM) backend, with JWT auth,
role-based admin dashboard, and eSewa payment integration.

## Structure

```
fullstack-ecommerce/
  backend/   -> Express API (deploy to Render)
  frontend/  -> React app (deploy to Vercel)
```

## How admin access works

There's no separate admin signup form. The **first user who ever signs up**
automatically becomes `role: "admin"` (see `backend/controllers/auth.controller.js`).
Everyone after that is a normal `user`. The "Admin Dashboard" link in the navbar,
and the `/admin` route itself, only render/allow access when the logged-in user's
role is `admin` (`Navbar.jsx`, `AdminRoute.jsx`).

To promote someone else to admin later, update their document directly in MongoDB:
```js
db.users.updateOne({ email: "someone@example.com" }, { $set: { role: "admin" } })
```

## Local setup

### Backend
```
cd backend
cp .env.example .env   # fill in MONGO_URI and Cloudinary keys at minimum, eSewa defaults work for test mode
npm install
npm run dev             # http://localhost:5000
node seed.js             # optional: adds sample menu items
```

## Product image uploads (Cloudinary)

The admin dashboard's product form has a file input that uploads directly to
Cloudinary through the backend (`POST /api/upload`, admin-only, multer in-memory
storage → streamed to Cloudinary → returns a hosted URL saved on the product).

1. Create a free account at cloudinary.com.
2. From your Cloudinary dashboard, copy the **Cloud name**, **API Key**, and
   **API Secret**.
3. Put them in `backend/.env`:
   ```
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   ```
4. Add the same three variables in Render's environment settings when you deploy.

There's also a plain "paste an image URL" fallback field in the admin form if you
ever want to skip the upload (e.g. using an already-hosted image).


### Frontend
```
cd frontend
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
```

Sign up your first account — it becomes admin — then log in and you'll see
"Admin Dashboard" in the navbar.

## eSewa payment flow (how it actually works)

1. User checks out from `/cart`. Frontend calls `POST /api/payment/esewa/initiate`.
2. Backend creates a `pending` `Order`, generates the required HMAC-SHA256
   signature, and returns the exact form fields eSewa needs.
3. Frontend builds a hidden HTML `<form>` and submits it (a real POST, not fetch) —
   this redirects the browser to eSewa's payment page.
4. User pays on eSewa's site. eSewa redirects back to your backend's
   `/api/payment/esewa/success` (or `/failure`) with a base64-encoded result.
5. Backend decodes it, **re-verifies with eSewa's official status-check API**
   (never trust the redirect alone), updates the order to `paid`/`failed`,
   then redirects the browser to your frontend's `/payment/success` or
   `/payment/failure` page.

### Testing payments (sandbox)
The `.env.example` values are eSewa's public **test** credentials — leave them as-is
for local testing:
- Merchant code: `EPAYTEST`
- Test eSewa ID: `9806800001` (or ...002 through ...005)
- Password: `Nepal@123`, MPIN: `1122`, OTP/token: `123456`
- Test payment URL: `https://rc-epay.esewa.com.np/api/epay/main/v2/form`

For production, register as an eSewa merchant, and eSewa will give you a real
merchant/product code and secret key — swap those into your Render environment
variables along with the production URLs (`https://epay.esewa.com.np/...`).

## Deploying

### Backend -> Render
1. Push `backend/` to GitHub (as its own repo, or point Render at the `backend`
   subdirectory of a monorepo).
2. On Render: New -> Web Service -> connect the repo.
   - Root directory: `backend` (if monorepo)
   - Build command: `npm install`
   - Start command: `npm start`
3. Add environment variables from `.env.example` in Render's dashboard. Important ones:
   - `MONGO_URI` — use MongoDB Atlas (Render doesn't host MongoDB)
   - `CLIENT_URL` — your Vercel frontend URL, e.g. `https://your-app.vercel.app`
   - `SERVER_URL` — your Render backend URL, e.g. `https://your-api.onrender.com`
     (eSewa redirects here, so this must be correct)
   - `JWT_SECRET` — generate a long random string
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — from your Cloudinary dashboard
4. Deploy. Note your live backend URL.

### Frontend -> Vercel
1. Push `frontend/` to GitHub.
2. On Vercel: New Project -> import the repo (set root directory to `frontend` if monorepo).
3. Framework preset: Vite. Build command `npm run build`, output dir `dist` (Vercel
   auto-detects these).
4. Add environment variable:
   - `VITE_API_URL` = `https://your-api.onrender.com/api`
5. Deploy. Note your live frontend URL.
6. **Go back to Render** and update `CLIENT_URL` to your real Vercel URL, then redeploy
   the backend so CORS and eSewa redirects point to the right place.

### Cross-domain cookie note
Render and Vercel are different domains, so browsers may block third-party cookies
depending on settings. The app already handles this with a **dual approach**:
JWT is set as an httpOnly cookie *and* returned in the JSON response, and the
frontend also stores it in `localStorage` and sends it as a `Bearer` token
(see `frontend/src/api/axios.js`). This works reliably across Render + Vercel
without needing special cookie configuration.

## What's included
- Home, Menu (search), Cart, Login, Signup pages
- JWT auth (signup/login/logout), bcrypt password hashing
- Redux Toolkit for auth + cart state, cart persisted to localStorage
- Role-based Admin Dashboard (product CRUD + order status management),
  only visible/reachable for `role: "admin"` users
- Cloudinary image upload for products (admin dashboard file input → Cloudinary)
- eSewa ePay v2 checkout with signature generation and server-side verification
- Render (`render.yaml`) and Vercel (`vercel.json`) deploy configs

## What you'll likely want to add next
- Pagination on the menu page once you have more products
- Email verification / password reset
- Order confirmation emails
- Product categories filter UI on the Menu page (backend already supports `?category=`)
