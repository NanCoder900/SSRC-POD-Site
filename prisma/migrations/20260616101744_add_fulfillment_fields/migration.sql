-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "cashfreeOrderId" TEXT,
ADD COLUMN     "courier" TEXT,
ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "qikinkOrderId" TEXT,
ADD COLUMN     "shippedAt" TIMESTAMP(3),
ADD COLUMN     "trackingNumber" TEXT,
ALTER COLUMN "status" SET DEFAULT 'pending';
