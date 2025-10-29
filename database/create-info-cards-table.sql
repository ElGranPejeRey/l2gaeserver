-- Create info_cards table for managing information cards
-- This table will store the information cards displayed in the "Información del Servidor" section

-- Create the info_cards table
CREATE TABLE IF NOT EXISTS info_cards (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    icon VARCHAR(100) NOT NULL,
    items TEXT[] NOT NULL DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    display_order INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_info_cards_status ON info_cards(status);
CREATE INDEX IF NOT EXISTS idx_info_cards_order ON info_cards(display_order);
CREATE INDEX IF NOT EXISTS idx_info_cards_created_at ON info_cards(created_at);

-- Enable Row Level Security
ALTER TABLE info_cards ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy for public read access (for displaying on main website)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'info_cards' 
        AND policyname = 'Public read access for info cards'
    ) THEN
        CREATE POLICY "Public read access for info cards" ON info_cards
            FOR SELECT USING (status = 'active');
    END IF;
END $$;

-- Policy for admin full access (for admin dashboard)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'info_cards' 
        AND policyname = 'Admin full access for info cards'
    ) THEN
        CREATE POLICY "Admin full access for info cards" ON info_cards
            FOR ALL USING (
                EXISTS (
                    SELECT 1 FROM admin_profiles 
                    WHERE admin_profiles.user_id = auth.uid() 
                    AND admin_profiles.role IN ('admin', 'super_admin')
                )
            );
    END IF;
END $$;

-- Insert sample data (current info cards from index.html)
INSERT INTO info_cards (title, icon, items, status, display_order) VALUES
('Configuración del Servidor', 'fas fa-server', 
 ARRAY['Crónica: Interludio', 'EXP / SP / Adena: x10', 'Drop: x5', 'Nobleza: Misión minorista o (DC)'], 
 'active', 1),

('Estado Premium', 'fas fa-crown', 
 ARRAY['1,5x caída', '1,5x Adena', '1,5x EXP / SP'], 
 'active', 2),

('Encantamiento y Aumentos', 'fas fa-magic', 
 ARRAY['Encantamiento seguro: +3', 'Encantamiento máximo de arma/armadura: +20', 'Aumentos máximos: 1 pasivo o 1 activo (sin juntas)'], 
 'active', 3),

('Equipamientos', 'fas fa-shield-alt', 
 ARRAY['Grado C: ADENA', '(AS) Grado: Artesano o DC', 'Tatuajes: C grado MAX, SON Skines los Tatoo'], 
 'active', 4),

('Sistema de clanes y límites', 'fas fa-users', 
 ARRAY['Máximo de miembros del clan: 40', 'Límite de jefes de incursión: 2 grupos por clan/aliado', 'Límite de jefes épicos: 2 grupos por clan/aliado'], 
 'active', 5),

('Gerente de Olimpiadas', 'fas fa-trophy', 
 ARRAY['Hora: 18:00 – 00:00 GMT-3', 'Encantamiento máximo: +10', 'Ciclo: 14 días', 'Joyas del jefe: Permitidas'], 
 'active', 6),

('Eventos', 'fas fa-calendar-alt', 
 ARRAY['Equipo contra equipo', 'cada team en un mapa distinto', '8 mapas de eventos en total', 'Los mejores PvP ganan 1 Piedra de Piel'], 
 'active', 7),

('Seguridad', 'fas fa-shield-alt', 
 ARRAY['Límite de clientes: 2 por PC', 'Protección DDoS'], 
 'active', 8),

('Donar Tienda', 'fas fa-store', 
 ARRAY['Tienda de donaciones disponible', 'Recompensas especiales', 'Soporte al servidor'], 
 'active', 9);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_info_cards_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_info_cards_updated_at
    BEFORE UPDATE ON info_cards
    FOR EACH ROW
    EXECUTE FUNCTION update_info_cards_updated_at();

-- Grant necessary permissions
GRANT SELECT ON info_cards TO anon;
GRANT SELECT ON info_cards TO authenticated;
GRANT ALL ON info_cards TO service_role;

-- Add comments for documentation
COMMENT ON TABLE info_cards IS 'Stores information cards displayed in the server information section';
COMMENT ON COLUMN info_cards.title IS 'Title of the information card';
COMMENT ON COLUMN info_cards.icon IS 'Font Awesome icon class for the card';
COMMENT ON COLUMN info_cards.items IS 'Array of text items displayed in the card';
COMMENT ON COLUMN info_cards.status IS 'Card status: active or inactive';
COMMENT ON COLUMN info_cards.display_order IS 'Order in which cards are displayed (lower numbers first)';
