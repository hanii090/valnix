-- Valnix Production Database Schema
-- This file contains the complete database structure for the Valnix application

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE plan_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE plan_category AS ENUM ('technology', 'ecommerce', 'saas', 'healthcare', 'fintech', 'education', 'food-beverage', 'retail', 'manufacturing', 'services', 'real-estate');
CREATE TYPE subscription_status AS ENUM ('active', 'canceled', 'past_due', 'unpaid', 'trialing');
CREATE TYPE payment_method AS ENUM ('card', 'paypal', 'bank_transfer');
CREATE TYPE export_format AS ENUM ('pdf', 'word', 'powerpoint', 'excel');

-- Users table (extends Clerk user data)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url TEXT,
    company_name VARCHAR(255),
    job_title VARCHAR(255),
    phone VARCHAR(50),
    country VARCHAR(100),
    timezone VARCHAR(50),
    marketing_consent BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    subscription_tier VARCHAR(50) DEFAULT 'free',
    subscription_status subscription_status DEFAULT 'active'
);

-- User profiles for additional information
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    website VARCHAR(255),
    linkedin_url VARCHAR(255),
    twitter_url VARCHAR(255),
    github_url VARCHAR(255),
    skills TEXT[],
    experience_years INTEGER,
    industry VARCHAR(100),
    company_size VARCHAR(50),
    funding_stage VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscription plans
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    monthly_price DECIMAL(10,2),
    yearly_price DECIMAL(10,2),
    features JSONB,
    limits JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User subscriptions
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID REFERENCES subscription_plans(id),
    stripe_subscription_id VARCHAR(255) UNIQUE,
    stripe_customer_id VARCHAR(255),
    status subscription_status DEFAULT 'active',
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT false,
    canceled_at TIMESTAMP WITH TIME ZONE,
    trial_start TIMESTAMP WITH TIME ZONE,
    trial_end TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Business plans
CREATE TABLE business_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category plan_category,
    status plan_status DEFAULT 'draft',
    content JSONB,
    metadata JSONB,
    tags TEXT[],
    is_public BOOLEAN DEFAULT false,
    public_url VARCHAR(255) UNIQUE,
    view_count INTEGER DEFAULT 0,
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE,
    archived_at TIMESTAMP WITH TIME ZONE
);

-- Plan versions for history tracking
CREATE TABLE plan_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_id UUID REFERENCES business_plans(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    content JSONB NOT NULL,
    metadata JSONB,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    change_summary TEXT
);

-- AI generation history
CREATE TABLE ai_generations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID REFERENCES business_plans(id) ON DELETE SET NULL,
    tool_id VARCHAR(100) NOT NULL,
    prompt TEXT NOT NULL,
    response JSONB NOT NULL,
    tokens_used INTEGER,
    cost DECIMAL(10,6),
    generation_time_ms INTEGER,
    status VARCHAR(50) DEFAULT 'completed',
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Usage tracking
CREATE TABLE usage_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    metadata JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Export history
CREATE TABLE export_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID REFERENCES business_plans(id) ON DELETE SET NULL,
    format export_format NOT NULL,
    file_url TEXT,
    file_size_bytes BIGINT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Templates
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category plan_category,
    content JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User template usage
CREATE TABLE user_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    template_id UUID REFERENCES templates(id) ON DELETE CASCADE,
    plan_id UUID REFERENCES business_plans(id) ON DELETE CASCADE,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics events
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    event_name VARCHAR(100) NOT NULL,
    event_data JSONB,
    session_id VARCHAR(255),
    page_url TEXT,
    referrer TEXT,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Support tickets
CREATE TABLE support_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(50) DEFAULT 'medium',
    status VARCHAR(50) DEFAULT 'open',
    category VARCHAR(100),
    assigned_to UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Support ticket responses
CREATE TABLE ticket_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID REFERENCES support_tickets(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    response TEXT NOT NULL,
    is_staff_response BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info',
    is_read BOOLEAN DEFAULT false,
    action_url TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- API keys for external integrations
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key_hash VARCHAR(255) NOT NULL,
    permissions JSONB,
    is_active BOOLEAN DEFAULT true,
    last_used TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Webhook endpoints
CREATE TABLE webhook_endpoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    events TEXT[],
    secret VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Webhook deliveries
CREATE TABLE webhook_deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    endpoint_id UUID REFERENCES webhook_endpoints(id) ON DELETE CASCADE,
    event_name VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    response_status INTEGER,
    response_body TEXT,
    delivery_time_ms INTEGER,
    success BOOLEAN,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_users_clerk_id ON users(clerk_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription_status ON users(subscription_status);
CREATE INDEX idx_business_plans_user_id ON business_plans(user_id);
CREATE INDEX idx_business_plans_status ON business_plans(status);
CREATE INDEX idx_business_plans_category ON business_plans(category);
CREATE INDEX idx_business_plans_public_url ON business_plans(public_url);
CREATE INDEX idx_business_plans_created_at ON business_plans(created_at);
CREATE INDEX idx_ai_generations_user_id ON ai_generations(user_id);
CREATE INDEX idx_ai_generations_created_at ON ai_generations(created_at);
CREATE INDEX idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX idx_usage_logs_created_at ON usage_logs(created_at);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_event_name ON analytics_events(event_name);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
CREATE INDEX idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- Create composite indexes for common queries
CREATE INDEX idx_business_plans_user_status ON business_plans(user_id, status);
CREATE INDEX idx_ai_generations_user_tool ON ai_generations(user_id, tool_id);
CREATE INDEX idx_usage_logs_user_action ON usage_logs(user_id, action);

-- Create full-text search indexes
CREATE INDEX idx_business_plans_search ON business_plans USING GIN (to_tsvector('english', title || ' ' || COALESCE(description, '')));
CREATE INDEX idx_templates_search ON templates USING GIN (to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscription_plans_updated_at BEFORE UPDATE ON subscription_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_business_plans_updated_at BEFORE UPDATE ON business_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_support_tickets_updated_at BEFORE UPDATE ON support_tickets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_webhook_endpoints_updated_at BEFORE UPDATE ON webhook_endpoints FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default subscription plans
INSERT INTO subscription_plans (name, slug, description, monthly_price, yearly_price, features, limits) VALUES
('Free', 'free', 'Perfect for trying out Valnix', 0, 0, 
 '["5 AI generations per day", "Access to all 6 business planning tools", "Basic PDF export", "Community support", "Standard response time"]',
 '{"generationsPerDay": 5}'),
('Starter', 'starter', 'Best for individual entrepreneurs', 10, 100,
 '["25 AI generations per day", "All 6 business planning tools", "Enhanced PDF export with branding", "Priority queue access", "Plan Gallery access", "Email support", "Advanced export formats"]',
 '{"generationsPerDay": 25}'),
('Pro', 'pro', 'Best for growing startups', 29, 290,
 '["100 AI generations per day", "All 6 business planning tools", "Premium PDF export with custom branding", "Priority queue access", "Plan Gallery access", "Priority email support", "Advanced export formats (Word, PowerPoint)", "Custom templates", "Analytics dashboard"]',
 '{"generationsPerDay": 100}'),
('Business', 'business', 'Best for established businesses', 79, 790,
 '["Unlimited AI generations per day", "All 6 business planning tools", "Enterprise PDF export with full branding", "Highest priority queue access", "Plan Gallery access", "Dedicated support manager", "All export formats (PDF, Word, PowerPoint, Excel)", "Custom templates & branding", "Advanced analytics dashboard", "Team collaboration features", "API access", "Custom integrations"]',
 '{"generationsPerDay": -1}');

-- Create views for common queries
CREATE VIEW user_usage_summary AS
SELECT 
    u.id as user_id,
    u.email,
    u.subscription_tier,
    COUNT(DISTINCT bp.id) as total_plans,
    COUNT(DISTINCT CASE WHEN bp.status = 'published' THEN bp.id END) as published_plans,
    COUNT(ag.id) as total_generations,
    COUNT(ag.id) FILTER (WHERE ag.created_at >= CURRENT_DATE - INTERVAL '30 days') as generations_last_30_days,
    MAX(bp.created_at) as last_plan_created,
    MAX(ag.created_at) as last_generation
FROM users u
LEFT JOIN business_plans bp ON u.id = bp.user_id
LEFT JOIN ai_generations ag ON u.id = ag.user_id
GROUP BY u.id, u.email, u.subscription_tier;

CREATE VIEW plan_analytics AS
SELECT 
    bp.id as plan_id,
    bp.title,
    bp.category,
    bp.view_count,
    bp.download_count,
    bp.created_at,
    u.email as creator_email,
    COUNT(ag.id) as generation_count
FROM business_plans bp
JOIN users u ON bp.user_id = u.id
LEFT JOIN ai_generations ag ON bp.id = ag.plan_id
GROUP BY bp.id, bp.title, bp.category, bp.view_count, bp.download_count, bp.created_at, u.email;

-- Create functions for common operations
CREATE OR REPLACE FUNCTION increment_plan_view_count(plan_url VARCHAR)
RETURNS VOID AS $$
BEGIN
    UPDATE business_plans 
    SET view_count = view_count + 1 
    WHERE public_url = plan_url;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION increment_plan_download_count(plan_url VARCHAR)
RETURNS VOID AS $$
BEGIN
    UPDATE business_plans 
    SET download_count = download_count + 1 
    WHERE public_url = plan_url;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_user_usage_limits(user_uuid UUID)
RETURNS JSONB AS $$
DECLARE
    user_plan VARCHAR;
    limits JSONB;
BEGIN
    SELECT subscription_tier INTO user_plan FROM users WHERE id = user_uuid;
    
    SELECT limits INTO limits FROM subscription_plans WHERE slug = user_plan;
    
    RETURN limits;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions (adjust based on your setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO valnix_app;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO valnix_app;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO valnix_app;