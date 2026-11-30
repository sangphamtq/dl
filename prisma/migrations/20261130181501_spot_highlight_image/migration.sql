-- AlterTable
ALTER TABLE "SpotHighlight" ADD COLUMN     "imageId" TEXT;

-- CreateIndex
CREATE INDEX "SpotHighlight_imageId_idx" ON "SpotHighlight"("imageId");

-- AddForeignKey
ALTER TABLE "SpotHighlight" ADD CONSTRAINT "SpotHighlight_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "Image"("id") ON DELETE SET NULL ON UPDATE CASCADE;
