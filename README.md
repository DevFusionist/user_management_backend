# User Management CRUD + OTP (Node.js, Express, MongoDB)

A production-minded starter you can actually run:
- Express + Mongoose CRUD for **User** (Name, Email, Phone, Addr, OTP, Verified)
- **Validation** with Joi + express-validator on params
- **Rate limiting** (no Redis; in-memory) with sensible buckets
- **Security**: helmet, CORS (configurable), HPP, mongo-sanitize, XSS clean, body-size limits
- **OTP auth** (no SMS): OTP is generated, hashed, stored with expiry, and **shown on-page/API** for demo
- **EJS pages** for quick UI (list/create/edit users, OTP login/verify)
- **Indexes** and lean reads, pagination on listing

## Quick start
```bash
cp .env.example .env
# edit MONGO_URI if needed
npm i
npm run start
# or: npm run dev
```

Open http://localhost:${PORT:-3000}

## REST API
- `POST /api/users` create user
- `GET /api/users` list users (query: `page`, `limit`, `q` search name/email/phone)
- `PUT /api/users/:id` update
- `DELETE /api/users/:id` delete

## OTP Auth (bonus)
- `POST /auth/request-otp` with `{ emailOrPhone }`
  - returns `{ message, otp }` (otp shown only for demo)
- `POST /auth/verify-otp` with `{ emailOrPhone, otp }`

## Notes
- Email/Phone unique with DB-level unique indexes. Duplicate keys return 409.
- OTP is **hashed** with bcrypt; stored as `otpHash` + `otpExpiresAt` on the user.
- Pages use standard forms for simplicity. No front-end build step required.
