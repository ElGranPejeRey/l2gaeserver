-- Fix dynamic_content table to support streamers
-- Execute this SQL in your Supabase SQL Editor

-- First, drop the existing constraint
ALTER TABLE dynamic_content DROP CONSTRAINT IF EXISTS dynamic_content_content_type_check;

-- Add the new constraint that includes 'streamer'
ALTER TABLE dynamic_content ADD CONSTRAINT dynamic_content_content_type_check 
    CHECK (content_type IN ('event', 'news', 'announcement', 'update', 'streamer'));

-- Add columns needed for streamers if they don't exist
DO $$ 
BEGIN
    -- Add url column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'dynamic_content' AND column_name = 'url') THEN
        ALTER TABLE dynamic_content ADD COLUMN url TEXT;
    END IF;
    
    -- Add platform column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'dynamic_content' AND column_name = 'platform') THEN
        ALTER TABLE dynamic_content ADD COLUMN platform TEXT;
    END IF;
    
    -- Add is_featured column if it doesn't exist (it should exist but let's be safe)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'dynamic_content' AND column_name = 'is_featured') THEN
        ALTER TABLE dynamic_content ADD COLUMN is_featured BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Insert sample streamers data
INSERT INTO dynamic_content (content_type, title, description, url, platform, status, is_featured, priority) VALUES
('streamer', 'Orihimee21', 'Streamer en vivo en Kick', 'https://player.kick.com/orihimee21?muted=true&autoplay=true', 'kick', 'active', true, 1),
('streamer', 'NanaMedina', 'Streamer en vivo en Kick', 'https://player.kick.com/nanamedina?muted=true&autoplay=true', 'kick', 'active', true, 2),
('streamer', 'Streamer3', 'Streamer en vivo en Kick', 'https://player.kick.com/streamer3?muted=true&autoplay=true', 'kick', 'active', true, 3)
ON CONFLICT DO NOTHING;

-- Success message
SELECT 'Streamers table fixed successfully!' as message;
