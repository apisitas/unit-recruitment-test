/*
  Warnings:

  - Changed the type of `userType` on the `CompanyUser` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "UserType" AS ENUM ('NORMAL', 'LEGAL');

-- AlterTable
ALTER TABLE "CompanyUser" DROP COLUMN "userType",
ADD COLUMN     "userType" "UserType" NOT NULL;
