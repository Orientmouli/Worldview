-- AlterTable
ALTER TABLE "NewsCluster" ADD COLUMN     "countryCodes" TEXT[] DEFAULT ARRAY[]::TEXT[];

