BEGIN;
CREATE TABLE "CmsEditor" (
    "id" TEXT PRIMARY KEY,
    "email" TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL CHECK ("role" IN ('editor', 'publisher')),
    "disabledAt" TIMESTAMP(3)
);
CREATE TABLE "CmsSession" (
    "tokenHash" TEXT PRIMARY KEY,
    "editorId" TEXT NOT NULL REFERENCES "CmsEditor"("id") ON DELETE CASCADE,
    "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "CmsSession_expiresAt_idx" ON "CmsSession" ("expiresAt");
CREATE TABLE "CmsRevision" (
    "id" TEXT PRIMARY KEY,
    "content" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "CmsState" (
    "id" TEXT PRIMARY KEY CHECK ("id" = 'site'),
    "version" INTEGER NOT NULL DEFAULT 0,
    "draftId" TEXT REFERENCES "CmsRevision"("id"),
    "publishedId" TEXT REFERENCES "CmsRevision"("id")
);
CREATE TABLE "CmsAudit" (
    "id" TEXT PRIMARY KEY,
    "action" TEXT NOT NULL CHECK ("action" IN ('save', 'publish', 'rollback')),
    "revisionId" TEXT NOT NULL REFERENCES "CmsRevision"("id"),
    "actorEmail" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "CmsAudit_createdAt_idx" ON "CmsAudit" ("createdAt");
CREATE INDEX "CmsAudit_revisionId_action_idx" ON "CmsAudit" ("revisionId", "action");
CREATE TABLE "CmsLoginWindow" (
    "key" TEXT PRIMARY KEY,
    "attempts" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL
);
INSERT INTO "CmsState" ("id") VALUES ('site');
COMMIT;
