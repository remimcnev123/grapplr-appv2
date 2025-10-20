-- Create login history table to track user sign-ins
CREATE TABLE login_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  login_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT,
  success BOOLEAN DEFAULT true
);

-- Create index for faster queries
CREATE INDEX idx_login_history_user ON login_history(user_id, login_at DESC);

-- Enable Row Level Security
ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;

-- Users can only view their own login history
CREATE POLICY "Users can view their own login history"
  ON login_history FOR SELECT
  USING (auth.uid() = user_id);

-- Allow inserting login records (from app)
CREATE POLICY "Allow inserting login records"
  ON login_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to automatically log successful logins
CREATE OR REPLACE FUNCTION log_user_login()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if last_sign_in_at changed (user just logged in)
  IF (NEW.last_sign_in_at IS DISTINCT FROM OLD.last_sign_in_at) THEN
    INSERT INTO login_history (user_id, login_at)
    VALUES (NEW.id, NEW.last_sign_in_at);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users to auto-log logins
CREATE TRIGGER on_user_login
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION log_user_login();
