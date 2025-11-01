-- Create function to automatically delete expired checkout sessions
-- This function will delete checkout sessions that are older than 3 days and still in pending status

CREATE OR REPLACE FUNCTION delete_expired_checkout_sessions()
RETURNS void AS $
BEGIN
  -- Delete expired pending checkout sessions
  DELETE FROM public.checkout_sessions
  WHERE status IN ('pending', 'awaiting_confirmation')
  AND created_at < NOW() - INTERVAL '3 days';
  
  -- Log the number of deleted sessions (optional, for monitoring)
  -- You can store this in a log table if needed
  RAISE NOTICE 'Deleted % expired checkout sessions', ROW_COUNT();
END;
$ LANGUAGE plpgsql;

-- Create a more detailed function that also logs deletions
CREATE OR REPLACE FUNCTION delete_expired_checkout_sessions_with_logging()
RETURNS void AS $
DECLARE
  deleted_count INTEGER;
BEGIN
  -- Delete expired pending checkout sessions
  WITH deleted_sessions AS (
    DELETE FROM public.checkout_sessions
    WHERE status IN ('pending', 'awaiting_confirmation')
    AND created_at < NOW() - INTERVAL '3 days'
    RETURNING *
  )
  SELECT COUNT(*) INTO deleted_count FROM deleted_sessions;
  
  -- You could insert into a log table here if needed
  -- INSERT INTO cleanup_logs (cleanup_type, deleted_count, cleanup_timestamp) 
  -- VALUES ('expired_checkout_sessions', deleted_count, NOW());
  
  RAISE NOTICE 'Deleted % expired checkout sessions', deleted_count;
END;
$ LANGUAGE plpgsql;

-- To schedule this function to run automatically, you would typically use:
-- 1. Supabase Cron (pg_cron extension) - if available:
-- SELECT cron.schedule('delete-expired-sessions', '0 0 * * *', $SELECT delete_expired_checkout_sessions();$);

-- 2. Or set up an external scheduler/cron job to call this function periodically

-- Example of how to manually run the cleanup:
-- SELECT delete_expired_checkout_sessions();