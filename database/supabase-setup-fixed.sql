-- Supabase Database Setup for L2GAE Admin System (FIXED VERSION)
-- Execute these SQL commands in your Supabase SQL Editor

-- Create admin_profiles table
CREATE TABLE IF NOT EXISTS admin_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
    avatar_url TEXT,
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on admin_profiles
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for admin_profiles
CREATE POLICY "Users can view their own profile" ON admin_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON admin_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Only admins can insert profiles" ON admin_profiles
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM admin_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('admin', 'super_admin')
        )
    );

-- Create content_management table for website content
CREATE TABLE IF NOT EXISTS content_management (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    section TEXT NOT NULL,
    content_key TEXT NOT NULL,
    content_value JSONB NOT NULL,
    language TEXT DEFAULT 'es',
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(section, content_key, language)
);

-- Enable RLS on content_management
ALTER TABLE content_management ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for content_management
CREATE POLICY "Only admins can manage content" ON content_management
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('admin', 'super_admin')
            AND is_active = true
        )
    );

-- Create streamers table
CREATE TABLE IF NOT EXISTS streamers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    platform TEXT NOT NULL,
    url TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    avatar_url TEXT,
    description TEXT,
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on streamers
ALTER TABLE streamers ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for streamers
CREATE POLICY "Only admins can manage streamers" ON streamers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('admin', 'super_admin')
            AND is_active = true
        )
    );

-- Create downloads table
CREATE TABLE IF NOT EXISTS downloads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    file_url TEXT,
    file_size TEXT,
    file_type TEXT,
    download_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on downloads
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for downloads
CREATE POLICY "Only admins can manage downloads" ON downloads
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('admin', 'super_admin')
            AND is_active = true
        )
    );

-- Create donation_tables table for currency conversion
CREATE TABLE IF NOT EXISTS donation_tables (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    currency TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    donate_coins INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on donation_tables
ALTER TABLE donation_tables ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for donation_tables
CREATE POLICY "Only admins can manage donation tables" ON donation_tables
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('admin', 'super_admin')
            AND is_active = true
        )
    );

-- Create admin_logs table for audit trail
CREATE TABLE IF NOT EXISTS admin_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    admin_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    table_name TEXT,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on admin_logs
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for admin_logs
CREATE POLICY "Only admins can view logs" ON admin_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('admin', 'super_admin')
            AND is_active = true
        )
    );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_admin_profiles_updated_at 
    BEFORE UPDATE ON admin_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_management_updated_at 
    BEFORE UPDATE ON content_management 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_streamers_updated_at 
    BEFORE UPDATE ON streamers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_downloads_updated_at 
    BEFORE UPDATE ON downloads 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_donation_tables_updated_at 
    BEFORE UPDATE ON donation_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to log admin actions
CREATE OR REPLACE FUNCTION log_admin_action()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO admin_logs (
        admin_id,
        action,
        table_name,
        record_id,
        old_values,
        new_values
    ) VALUES (
        auth.uid(),
        TG_OP,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Create triggers for logging
CREATE TRIGGER log_content_management_changes
    AFTER INSERT OR UPDATE OR DELETE ON content_management
    FOR EACH ROW EXECUTE FUNCTION log_admin_action();

CREATE TRIGGER log_streamers_changes
    AFTER INSERT OR UPDATE OR DELETE ON streamers
    FOR EACH ROW EXECUTE FUNCTION log_admin_action();

CREATE TRIGGER log_downloads_changes
    AFTER INSERT OR UPDATE OR DELETE ON downloads
    FOR EACH ROW EXECUTE FUNCTION log_admin_action();

CREATE TRIGGER log_donation_tables_changes
    AFTER INSERT OR UPDATE OR DELETE ON donation_tables
    FOR EACH ROW EXECUTE FUNCTION log_admin_action();

-- Insert sample content
INSERT INTO content_management (section, content_key, content_value, language) VALUES
('hero', 'title', '{"es": "L2GAE - Servidor Interlude", "en": "L2GAE - Interlude Server", "pt": "L2GAE - Servidor Interlude"}', 'es'),
('hero', 'subtitle', '{"es": "La mejor experiencia de Lineage 2", "en": "The best Lineage 2 experience", "pt": "A melhor experiência do Lineage 2"}', 'es'),
('server_info', 'description', '{"es": "Servidor activo 24/7 con las mejores características", "en": "24/7 active server with the best features", "pt": "Servidor ativo 24/7 com as melhores características"}', 'es');

-- Insert sample streamers
INSERT INTO streamers (name, platform, url, status, description) VALUES
('Streamer1', 'Twitch', 'https://twitch.tv/streamer1', 'active', 'Streamer oficial del servidor'),
('Streamer2', 'YouTube', 'https://youtube.com/streamer2', 'active', 'Canal de YouTube oficial'),
('Streamer3', 'Facebook', 'https://facebook.com/streamer3', 'inactive', 'Streamer inactivo');

-- Insert sample downloads
INSERT INTO downloads (title, description, file_size, sort_order) VALUES
('Cliente del Juego (opción 1)', 'Descarga el cliente completo de L2 Interlude', '2.1 GB', 1),
('Cliente del Juego (opción 2)', 'Parche específico para nuestro servidor', '45 MB', 2),
('Cliente del Juego (opción 3)', 'Calculadora de stats y herramientas útiles', '12 MB', 3);

-- Insert sample donation tables
INSERT INTO donation_tables (currency, amount, donate_coins, sort_order) VALUES
('ARS', 15000.00, 1000, 1),
('ARS', 30000.00, 2200, 2),
('ARS', 45000.00, 3500, 3),
('USD', 10.00, 1000, 1),
('USD', 15.00, 1550, 2),
('USD', 20.00, 2200, 3),
('USD', 30.00, 3500, 4),
('USD', 40.00, 4800, 5),
('USD', 50.00, 6000, 6),
('CLP', 10000.00, 1000, 1),
('CLP', 15000.00, 1550, 2),
('CLP', 20000.00, 2200, 3),
('CLP', 30000.00, 3500, 4),
('CLP', 40000.00, 4800, 5),
('CLP', 50000.00, 6000, 6);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_admin_profiles_user_id ON admin_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_email ON admin_profiles(email);
CREATE INDEX IF NOT EXISTS idx_content_management_section ON content_management(section);
CREATE INDEX IF NOT EXISTS idx_streamers_status ON streamers(status);
CREATE INDEX IF NOT EXISTS idx_downloads_active ON downloads(is_active);
CREATE INDEX IF NOT EXISTS idx_donation_tables_currency ON donation_tables(currency);
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin_id ON admin_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON admin_logs(created_at);

-- Create dynamic_content table for website content
CREATE TABLE IF NOT EXISTS dynamic_content (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    content_type TEXT NOT NULL CHECK (content_type IN ('event', 'news', 'announcement', 'update')),
    title TEXT NOT NULL,
    description TEXT,
    content TEXT,
    event_date TIMESTAMP WITH TIME ZONE,
    event_type TEXT CHECK (event_type IN ('pvp', 'pve', 'social', 'especial')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'scheduled', 'completed', 'archived')),
    priority INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    image_url TEXT,
    created_by UUID REFERENCES admin_profiles(user_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on dynamic_content
ALTER TABLE dynamic_content ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for dynamic_content
CREATE POLICY "Anyone can view active content" ON dynamic_content
    FOR SELECT USING (status IN ('active', 'scheduled'));

CREATE POLICY "Admins can manage content" ON dynamic_content
    FOR ALL USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')))
    WITH CHECK (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

-- Create indexes for dynamic_content
CREATE INDEX IF NOT EXISTS idx_dynamic_content_type ON dynamic_content(content_type);
CREATE INDEX IF NOT EXISTS idx_dynamic_content_status ON dynamic_content(status);
CREATE INDEX IF NOT EXISTS idx_dynamic_content_featured ON dynamic_content(is_featured);
CREATE INDEX IF NOT EXISTS idx_dynamic_content_created_at ON dynamic_content(created_at);

-- Success message
SELECT 'Database setup completed successfully!' as message;
