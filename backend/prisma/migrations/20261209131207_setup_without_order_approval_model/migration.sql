/*
  Warnings:

  - You are about to drop the `OrderApproval` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `basePrice` to the `Product` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "OrderApproval" DROP CONSTRAINT "OrderApproval_approverId_fkey";

-- DropForeignKey
ALTER TABLE "OrderApproval" DROP CONSTRAINT "OrderApproval_orderId_fkey";

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "basePrice" DECIMAL(12,2) NOT NULL;

-- DropTable
DROP TABLE "OrderApproval";

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
