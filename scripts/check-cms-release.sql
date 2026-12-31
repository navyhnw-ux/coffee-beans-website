-- Run with the application's actual DB login. Print no account, token or content fields.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL search_path = pg_catalog, public;
DO $check$
DECLARE
 t text;
 priv text;
 allowed text[];
 rel regclass;
BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname=current_user AND
    (rolsuper OR rolcreaterole OR rolcreatedb OR rolbypassrls OR rolreplication))
    OR has_schema_privilege('public','CREATE') THEN
   RAISE EXCEPTION 'CMS runtime may not administer the database or schema';
 END IF;
 FOR t, allowed IN SELECT * FROM (VALUES
   ('CmsEditor',ARRAY['SELECT']),
   ('CmsSession',ARRAY['SELECT','INSERT','DELETE']),
   ('CmsLoginWindow',ARRAY['SELECT','INSERT','UPDATE','DELETE']),
   ('CmsRevision',ARRAY['SELECT','INSERT']),
   ('CmsState',ARRAY['SELECT','UPDATE']),
   ('CmsAudit',ARRAY['SELECT','INSERT'])
 ) AS grants(tab,perms) LOOP
   rel := format('public.%I', t)::regclass;
   IF EXISTS (SELECT FROM pg_class WHERE oid=rel AND
     (relkind <> 'r' OR pg_has_role(relowner,'MEMBER'))) THEN
     RAISE EXCEPTION 'CMS runtime cannot own %', t;
   END IF;
   FOREACH priv IN ARRAY ARRAY['SELECT','INSERT','DELETE','UPDATE','TRUNCATE','REFERENCES','TRIGGER'] LOOP
     IF has_table_privilege(rel,priv) <> (priv=ANY(allowed)) OR
       (NOT priv=ANY(allowed) AND CASE WHEN priv IN ('INSERT','UPDATE','REFERENCES')
           THEN has_any_column_privilege(rel,priv) ELSE false END) THEN
       RAISE EXCEPTION 'Unexpected CMS privilege on % for %', t, priv;
     END IF;
   END LOOP;
 END LOOP;
 IF (SELECT count(*) FROM "CmsState")<>1 OR NOT EXISTS (
    SELECT FROM "CmsState" s WHERE s.id='site' AND version>=0 AND
     ("draftId" IS NULL OR EXISTS(SELECT FROM "CmsRevision" WHERE id=s."draftId")) AND
     ("publishedId" IS NULL OR (EXISTS(SELECT FROM "CmsRevision" WHERE id=s."publishedId")
       AND EXISTS(SELECT FROM "CmsAudit" WHERE "revisionId"=s."publishedId" AND action='publish'))))
   OR EXISTS (SELECT FROM "CmsAudit" a LEFT JOIN "CmsRevision" r ON a."revisionId"=r.id WHERE r.id IS NULL)
   OR NOT EXISTS (SELECT FROM "CmsEditor" WHERE role='publisher' AND "disabledAt" IS NULL) THEN
    RAISE EXCEPTION 'CMS state, audit or publisher prerequisite missing';
 END IF;
END $check$;
SELECT version, "publishedId" IS NOT NULL AS published,
  (SELECT count(*) FROM "CmsRevision") AS revisions,
  (SELECT count(*) FROM "CmsAudit") AS audit_records,
  (SELECT count(*) FROM "CmsEditor" WHERE "disabledAt" IS NULL) AS enabled_accounts
FROM "CmsState";
COMMIT;
