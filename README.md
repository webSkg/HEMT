# HEMT NGO Management Platform

A dynamic Next.js App Router platform for Health and Educational Management Trust, with PostgreSQL CMS, private role-based administration, contact and newsletter forms, and Razorpay payment verification.

## Requirements

- Node.js 20+
- PostgreSQL 14+
- Razorpay merchant account for live payments
- Cloudinary account for media uploads
- SMTP provider for donation and contact notifications

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

3. Configure all required database, authentication, payment, Cloudinary, and SMTP values.

4. Generate Prisma and apply the migration:

   ```bash
   npm run prisma:generate
   npx prisma migrate deploy
   npm run prisma:seed
   ```

   For local migration development:

   ```bash
   npx prisma migrate dev --name init
   ```

5. Start the application:

   ```bash
   npm run dev
   ```

## Private Admin

The public navigation does not expose an admin link. Initialize credentials using `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD`, then run `npm run prisma:seed`. Sign in at `/admin/login`.

Every `/admin/*` page and `/api/admin/*` endpoint requires server-side JWT authentication.

## Donation Payments

The server creates Razorpay orders and stores pending orders in PostgreSQL. The frontend must not mark donations paid. Payment signatures are verified at `/api/donations/verify`, and Razorpay webhooks must target `/api/razorpay/webhook` with `RAZORPAY_WEBHOOK_SECRET` configured.

## Media and Documents

Cloudinary credentials enable uploaded images and documents. Configure file size and MIME restrictions before production use.

## Verification

```bash
npm run lint
npm run build
```

Production:

```bash
npm run prisma:migrate
npm run start
```
