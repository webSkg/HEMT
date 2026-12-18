CREATE TYPE "DonationMode" AS ENUM ('RAZORPAY', 'UPI_QR', 'BANK_TRANSFER');

ALTER TABLE "Donation"
  ADD COLUMN "paymentMode" "DonationMode" NOT NULL DEFAULT 'RAZORPAY',
  ADD COLUMN "paymentReference" TEXT,
  ADD COLUMN "donorPanEncrypted" TEXT,
  ADD COLUMN "donorPanIv" TEXT,
  ADD COLUMN "donorPanTag" TEXT,
  ADD COLUMN "donorPanLast4" TEXT;

CREATE INDEX "Donation_paymentMode_status_createdAt_idx"
  ON "Donation"("paymentMode", "status", "createdAt");
