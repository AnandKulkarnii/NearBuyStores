/*
  Warnings:

  - Made the column `productId` on table `InquiryMessage` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_InquiryMessage" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "message" TEXT NOT NULL,
    "senderId" INTEGER NOT NULL,
    "receiverId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InquiryMessage_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "InquiryMessage_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "InquiryMessage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "UploadProduct" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_InquiryMessage" ("createdAt", "id", "isDeleted", "message", "productId", "receiverId", "senderId", "updatedAt") SELECT "createdAt", "id", "isDeleted", "message", "productId", "receiverId", "senderId", "updatedAt" FROM "InquiryMessage";
DROP TABLE "InquiryMessage";
ALTER TABLE "new_InquiryMessage" RENAME TO "InquiryMessage";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
