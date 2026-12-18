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

Donors can pay through Razorpay, a dynamic UPI QR using HEMT's configured UPI ID, or direct bank transfer. Manual UPI/bank donations are recorded as `PENDING`; finance staff must verify the actual bank credit before changing a record to `PAID` or issuing a receipt. Donors can submit a UTR/reference to help reconcile the payment.

Razorpay orders are also stored as pending. The frontend must not mark gateway donations paid. Payment signatures are verified at `/api/donations/verify`, and Razorpay webhooks must target `/api/razorpay/webhook` with `RAZORPAY_WEBHOOK_SECRET` configured.

PAN is optional. If collected, it is encrypted with AES-256-GCM before database storage; the admin API only returns the final four characters. Set a unique `DONOR_PAN_ENCRYPTION_KEY` containing 64 hex characters (32 random bytes) in the server environment, such as Vercel Project Settings → Environment Variables. Keep backups securely; PAN values cannot be decrypted without this key. Do not put this key in a `NEXT_PUBLIC_*` variable or commit it.

Manual donations use the `DonationMode` migration. Apply database migrations before deploying code that uses it (`npm run prisma:migrate`).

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
