-- Visitor Device & IP Analytics (Super Admin Only)

CREATE TABLE IF NOT EXISTS visitor_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL DEFAULT '/',
  ip_address TEXT NOT NULL DEFAULT 'Unknown',
  device_type TEXT NOT NULL DEFAULT 'Desktop' CHECK (device_type IN ('Mobile', 'Tablet', 'Desktop')),
  device_name TEXT NOT NULL DEFAULT 'Unknown Device',
  browser TEXT NOT NULL DEFAULT 'Unknown Browser',
  os TEXT NOT NULL DEFAULT 'Unknown OS',
  user_agent TEXT,
  city TEXT,
  country TEXT,
  referrer TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_created ON visitor_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_ip ON visitor_logs(ip_address);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_device_type ON visitor_logs(device_type);

ALTER TABLE visitor_logs ENABLE ROW LEVEL SECURITY;
