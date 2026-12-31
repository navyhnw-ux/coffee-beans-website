-- Aggregate preflight only. Use a read-only auditor with catalog visibility in the intended OS project.
SELECT
  (SELECT count(*) FROM public.mp_storefronts WHERE status='active') AS active_storefronts,
  (SELECT count(*) FROM public.mp_catalog_skus WHERE enabled) AS enabled_mappings,
  (SELECT count(*) FROM public.mp_official_menu_skus) AS menu_skus,
  (SELECT count(distinct mp_product_id) FROM public.mp_official_menu_skus) AS menu_products,
  (SELECT count(*) FROM public.mp_storefronts s CROSS JOIN LATERAL public.mp_read_public_catalog(s.id) p WHERE s.status='active') AS visible_skus,
  (SELECT bool_and(relrowsecurity) FROM pg_class WHERE oid IN
    ('public.mp_storefronts'::regclass,'public.mp_catalog_skus'::regclass,'public.mp_official_menu_skus'::regclass)) AS catalog_rls,
  has_function_privilege('anon','public.mp_read_public_catalog(text)','EXECUTE') AS anon_rpc,
  has_function_privilege('authenticated','public.mp_read_public_catalog(text)','EXECUTE') AS user_rpc,
  has_function_privilege('service_role','public.mp_read_public_catalog(text)','EXECUTE') AS service_rpc;
