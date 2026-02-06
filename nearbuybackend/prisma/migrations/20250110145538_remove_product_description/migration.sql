/*
  Warnings:

  - You are about to drop the column `product_description` on the `UploadProduct` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_UploadProduct" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "retailer_id" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "UploadProduct_retailer_id_fkey" FOREIGN KEY ("retailer_id") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_UploadProduct" ("category", "created_at", "description", "id", "image", "isDeleted", "name", "retailer_id", "updated_at") SELECT "category", "created_at", "description", "id", "image", "isDeleted", "name", "retailer_id", "updated_at" FROM "UploadProduct";
DROP TABLE "UploadProduct";
ALTER TABLE "new_UploadProduct" RENAME TO "UploadProduct";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
