/*
  Warnings:

  - You are about to drop the column `feedback` on the `Email` table. All the data in the column will be lost.
  - You are about to drop the column `timestamp` on the `Email` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Email" DROP COLUMN "feedback",
DROP COLUMN "timestamp",
ADD COLUMN     "sender" TEXT;
