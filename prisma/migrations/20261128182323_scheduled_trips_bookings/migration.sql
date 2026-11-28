-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

-- AlterTable
ALTER TABLE "tour_package" ADD COLUMN     "bookingsCloseAt" DATE,
ADD COLUMN     "startDate" DATE;

-- CreateTable
CREATE TABLE "booking" (
    "id" TEXT NOT NULL,
    "number" SERIAL NOT NULL,
    "packageId" TEXT,
    "tripTitle" TEXT NOT NULL,
    "tripDate" DATE NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "country" TEXT,
    "travellers" INTEGER NOT NULL,
    "priceOption" TEXT,
    "currency" "Currency",
    "message" TEXT NOT NULL DEFAULT '',
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "staffNotes" TEXT NOT NULL DEFAULT '',
    "sourceUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "booking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "booking_number_key" ON "booking"("number");

-- CreateIndex
CREATE INDEX "booking_packageId_status_idx" ON "booking"("packageId", "status");

-- CreateIndex
CREATE INDEX "booking_status_createdAt_idx" ON "booking"("status", "createdAt");

-- CreateIndex
CREATE INDEX "booking_email_idx" ON "booking"("email");

-- CreateIndex
CREATE INDEX "tour_package_startDate_idx" ON "tour_package"("startDate");

-- AddForeignKey
ALTER TABLE "booking" ADD CONSTRAINT "booking_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "tour_package"("id") ON DELETE SET NULL ON UPDATE CASCADE;
