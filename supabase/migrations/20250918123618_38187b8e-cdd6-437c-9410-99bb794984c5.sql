-- Fix security issues from the linter

-- 1. Add RLS policies for password_reset_tokens table
CREATE POLICY "Users can view their own reset tokens" ON public.password_reset_tokens
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reset tokens" ON public.password_reset_tokens
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reset tokens" ON public.password_reset_tokens
FOR UPDATE USING (auth.uid() = user_id);

-- 2. Fix search path for existing functions if needed
-- (Note: The existing functions already have the correct search_path set)

-- 3. Password protection will be handled at the application level