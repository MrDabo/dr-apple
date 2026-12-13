/*
# Revoke RPC execute on trigger function log_product_activity

The trigger function log_product_activity() is SECURITY DEFINER and only meant
to fire via the AFTER INSERT/UPDATE/DELETE trigger on products. It should not
be callable directly via the REST API. Revoke EXECUTE from anon and
authenticated so it can't be invoked via /rest/v1/rpc/log_product_activity.
The is_staff() and is_owner() helpers remain executable — they are needed by
RLS policies and only return booleans.
*/

REVOKE EXECUTE ON FUNCTION log_product_activity() FROM anon, authenticated;
