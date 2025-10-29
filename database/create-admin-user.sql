-- Script para crear usuario administrador en Supabase
-- Ejecuta este script DESPUÉS de ejecutar supabase-setup-fixed.sql

-- PASO 1: Crear usuario en Supabase Auth (hazlo desde el dashboard)
-- 1. Ve a Authentication > Users en tu dashboard de Supabase
-- 2. Haz clic en "Add user"
-- 3. Ingresa:
--    - Email: admin@l2gae.com
--    - Password: AdminL2GAE2024! (o la contraseña que prefieras)
--    - Auto Confirm User: ✅ Marcado
-- 4. Haz clic en "Create user"
-- 5. Copia el USER_ID que aparece en la lista de usuarios

-- PASO 2: Ejecutar este SQL (reemplaza USER_ID_AQUI con el ID del usuario creado)
-- Ejecuta este SQL DESPUÉS de crear el usuario en el paso 1

INSERT INTO admin_profiles (user_id, email, full_name, role)
VALUES (
    'USER_ID_AQUI', -- Reemplaza con el USER_ID del usuario creado en el paso 1
    'admin@l2gae.com', -- Usa el mismo email que usaste en el paso 1
    'Administrador L2GAE',
    'super_admin'
);

-- PASO 3: Verificar que el usuario fue creado correctamente
SELECT 
    ap.id,
    ap.email,
    ap.full_name,
    ap.role,
    ap.is_active,
    ap.created_at,
    ap.last_login
FROM admin_profiles ap
WHERE ap.email = 'admin@l2gae.com';

-- Si todo está correcto, deberías ver una fila con los datos del administrador

-- PASO 4: Insertar datos de ejemplo para el dashboard
-- Insertar contenido de ejemplo
INSERT INTO content_management (section, content_key, content_value, language) VALUES
('hero', 'title', '{"es": "L2GAE - Servidor Interlude", "en": "L2GAE - Interlude Server", "pt": "L2GAE - Servidor Interlude"}', 'es'),
('hero', 'subtitle', '{"es": "La mejor experiencia de Lineage 2", "en": "The best Lineage 2 experience", "pt": "A melhor experiência do Lineage 2"}', 'es'),
('server_info', 'description', '{"es": "Servidor activo 24/7 con las mejores características", "en": "24/7 active server with the best features", "pt": "Servidor ativo 24/7 com as melhores características"}', 'es'),
('about', 'description', '{"es": "Descubre el mejor servidor de Lineage 2 Interlude", "en": "Discover the best Lineage 2 Interlude server", "pt": "Descubra o melhor servidor de Lineage 2 Interlude"}', 'es');

-- Insertar streamers de ejemplo
INSERT INTO streamers (name, platform, url, status, description) VALUES
('Streamer1', 'Twitch', 'https://twitch.tv/streamer1', 'active', 'Streamer oficial del servidor'),
('Streamer2', 'YouTube', 'https://youtube.com/streamer2', 'active', 'Canal de YouTube oficial'),
('Streamer3', 'Facebook', 'https://facebook.com/streamer3', 'inactive', 'Streamer inactivo');

-- Insertar descargas de ejemplo
INSERT INTO downloads (title, description, file_size, sort_order) VALUES
('Cliente del Juego (opción 1)', 'Descarga el cliente completo de L2 Interlude', '2.1 GB', 1),
('Cliente del Juego (opción 2)', 'Parche específico para nuestro servidor', '45 MB', 2),
('Cliente del Juego (opción 3)', 'Calculadora de stats y herramientas útiles', '12 MB', 3);

-- Insertar tablas de donación de ejemplo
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

-- Mensaje de éxito
SELECT 'Usuario administrador creado exitosamente!' as message;






