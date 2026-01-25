/*
  Warnings:

  - The primary key for the `Email` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `gmailId` on the `Email` table. All the data in the column will be lost.
  - You are about to drop the column `sender` on the `Email` table. All the data in the column will be lost.
  - Added the required column `emailId` to the `Email` table without a default value. This is not possible if the table is not empty.
  - Added the required column `isCorrect` to the `Email` table without a default value. This is not possible if the table is not empty.
  - Made the column `subject` on table `Email` required. This step will fail if there are existing NULL values in that column.
  - Made the column `content` on table `Email` required. This step will fail if there are existing NULL values in that column.
  - Made the column `label` on table `Email` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "public"."Email_gmailId_key";

-- AlterTable
ALTER TABLE "public"."Email" DROP CONSTRAINT "Email_pkey",
DROP COLUMN "gmailId",
DROP COLUMN "sender",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "emailId" TEXT NOT NULL,
ADD COLUMN     "isCorrect" BOOLEAN NOT NULL,
ADD COLUMN     "previousPrediction" TEXT,
ADD COLUMN     "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ALTER COLUMN "subject" SET NOT NULL,
ALTER COLUMN "content" SET NOT NULL,
ALTER COLUMN "label" SET NOT NULL,
ADD CONSTRAINT "Email_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "Email_id_seq";
