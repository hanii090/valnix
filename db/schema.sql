-- Enable Row Level Security
ALTER TABLE IF EXISTS public.analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.subscription ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.public_plan ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.referral ENABLE ROW LEVEL SECURITY;

-- Analysis table
CREATE TABLE IF NOT EXISTS public.analysis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  tool_name TEXT NOT NULL,
  inputs JSONB NOT NULL,
  markdown_output TEXT NOT NULL,
  raw_json JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Usage table
CREATE TABLE IF NOT EXISTS public.usage (
  user_id TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  count INTEGER DEFAULT 0,
  plan_tier TEXT NOT NULL DEFAULT 'Free',
  PRIMARY KEY (user_id, date)
);

-- Subscription table
CREATE TABLE IF NOT EXISTS public.subscription (
  user_id TEXT PRIMARY KEY,
  -- Added 'Plus' tier; keep legacy 'Starter' & 'Business' for backward compatibility.
  plan_name TEXT NOT NULL DEFAULT 'Free' CHECK (plan_name IN ('Free', 'Starter', 'Pro', 'Plus', 'Business')),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  renew_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Public plan table
CREATE TABLE IF NOT EXISTS public.public_plan (
  plan_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  markdown_output TEXT NOT NULL,
  created_by TEXT NOT NULL,
  public_url TEXT UNIQUE NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Referral table
CREATE TABLE IF NOT EXISTS public.referral (
  user_id TEXT PRIMARY KEY,
  referral_code TEXT UNIQUE NOT NULL,
  referred_users TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_analysis_user_id ON public.analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_created_at ON public.analysis(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analysis_tool_name ON public.analysis(tool_name);
CREATE INDEX IF NOT EXISTS idx_usage_user_date ON public.usage(user_id, date);
CREATE INDEX IF NOT EXISTS idx_public_plan_url ON public.public_plan(public_url);
CREATE INDEX IF NOT EXISTS idx_public_plan_category ON public.public_plan(category);

-- Row Level Security Policies

-- Analysis policies
CREATE POLICY "Users can view their own analysis" ON public.analysis
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own analysis" ON public.analysis
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own analysis" ON public.analysis
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Usage policies
CREATE POLICY "Users can view their own usage" ON public.usage
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own usage" ON public.usage
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own usage" ON public.usage
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Subscription policies
CREATE POLICY "Users can view their own subscription" ON public.subscription
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own subscription" ON public.subscription
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own subscription" ON public.subscription
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Public plan policies (public read access)
CREATE POLICY "Anyone can view public plans" ON public.public_plan
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own public plans" ON public.public_plan
  FOR INSERT WITH CHECK (auth.uid()::text = created_by);

CREATE POLICY "Users can update their own public plans" ON public.public_plan
  FOR UPDATE USING (auth.uid()::text = created_by);

-- Referral policies
CREATE POLICY "Users can view their own referral" ON public.referral
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own referral" ON public.referral
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own referral" ON public.referral
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for subscription table
CREATE TRIGGER update_subscription_updated_at 
  BEFORE UPDATE ON public.subscription
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- User Analyses table (for new API format)
CREATE TABLE IF NOT EXISTS public.user_analyses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  tool_name TEXT NOT NULL,
  input_text TEXT NOT NULL,
  output_text TEXT NOT NULL,
  quality_level TEXT DEFAULT 'standard',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Analytics Events table
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  tool_name TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Additional indexes
CREATE INDEX IF NOT EXISTS idx_user_analyses_user_id ON public.user_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_analyses_created_at ON public.user_analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_timestamp ON public.analytics_events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_type ON public.analytics_events(event_type);

-- Row Level Security for new tables
ALTER TABLE IF EXISTS public.user_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Policies for user_analyses
CREATE POLICY "Users can view their own analyses" ON public.user_analyses
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own analyses" ON public.user_analyses
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own analyses" ON public.user_analyses
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Policies for analytics_events
CREATE POLICY "Users can view their own events" ON public.analytics_events
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert their own events" ON public.analytics_events
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Function to reset daily usage (run via cron)
CREATE OR REPLACE FUNCTION reset_daily_usage()
RETURNS void AS $$
BEGIN
  INSERT INTO public.usage (user_id, date, count, plan_tier)
  SELECT DISTINCT user_id, CURRENT_DATE, 0, plan_name
  FROM public.subscription
  WHERE user_id NOT IN (
    SELECT user_id FROM public.usage WHERE date = CURRENT_DATE
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;