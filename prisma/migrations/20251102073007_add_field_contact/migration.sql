/*
  Warnings:

  - You are about to drop the column `nationalId` on the `CompanyUser` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[idCardNumber]` on the table `CompanyUser` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `contactEmail` to the `CompanyUser` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contactFirstName` to the `CompanyUser` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contactLastName` to the `CompanyUser` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contactPhone` to the `CompanyUser` table without a default value. This is not possible if the table is not empty.
  - Added the required column `idCardNumber` to the `CompanyUser` table without a default value. This is not possible if the table is not empty.
  - Made the column `road` on table `CompanyUser` required. This step will fail if there are existing NULL values in that column.
  - Made the column `subDistrict` on table `CompanyUser` required. This step will fail if there are existing NULL values in that column.
  - Made the column `district` on table `CompanyUser` required. This step will fail if there are existing NULL values in that column.
  - Made the column `province` on table `CompanyUser` required. This step will fail if there are existing NULL values in that column.
  - Made the column `postalCode` on table `CompanyUser` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "ContactPrefix" AS ENUM ('MR', 'MRS', 'MS');

-- AlterTable
ALTER TABLE "CompanyUser" DROP COLUMN "nationalId",
ADD COLUMN     "contactEmail" TEXT NOT NULL,
ADD COLUMN     "contactFirstName" TEXT NOT NULL,
ADD COLUMN     "contactLastName" TEXT NOT NULL,
ADD COLUMN     "contactPhone" TEXT NOT NULL,
ADD COLUMN     "contactPrefix" "ContactPrefix",
ADD COLUMN     "idCardNumber" TEXT NOT NULL,
ADD COLUMN     "referralCode" TEXT,
ALTER COLUMN "road" SET NOT NULL,
ALTER COLUMN "subDistrict" SET NOT NULL,
ALTER COLUMN "district" SET NOT NULL,
ALTER COLUMN "province" SET NOT NULL,
ALTER COLUMN "postalCode" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "CompanyUser_idCardNumber_key" ON "CompanyUser"("idCardNumber");
