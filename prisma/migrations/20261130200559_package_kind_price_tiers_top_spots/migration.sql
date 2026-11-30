-- CreateEnum
CREATE TYPE "PackageKind" AS ENUM ('TOUR', 'EVENT');

-- CreateEnum
CREATE TYPE "PriceTier" AS ENUM ('CLASSIC', 'COMFORT', 'GOLD');

-- AlterTable
ALTER TABLE "package_price" ADD COLUMN     "tier" "PriceTier";

-- AlterTable
ALTER TABLE "tour_package" ADD COLUMN     "kind" "PackageKind" NOT NULL DEFAULT 'TOUR';

-- CreateTable
CREATE TABLE "top_spot" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "summary" TEXT NOT NULL DEFAULT '',
    "linkUrl" TEXT,
    "imageId" TEXT,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "top_spot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "top_spot_status_sortOrder_idx" ON "top_spot"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "tour_package_kind_status_idx" ON "tour_package"("kind", "status");

-- AddForeignKey
ALTER TABLE "top_spot" ADD CONSTRAINT "top_spot_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
