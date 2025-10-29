// Streamers Loader - Carga streamers dinámicamente desde Supabase
import { supabase } from './supabase-config.js';

// Función para verificar y corregir URLs de Kick
function validateKickUrl(url) {
    // Verificar si es una URL de Kick válida
    if (!url.includes('kick.com')) {
        return url;
    }
    
    // Intentar diferentes formatos de URL para Kick
    let correctedUrl = url;
    
    // Formato 1: Usar el formato oficial de Kick para embeds (más simple)
    if (url.includes('player.kick.com')) {
        // Limpiar parámetros existentes y usar formato básico
        const username = url.replace('https://player.kick.com/', '').split('?')[0];
        correctedUrl = `https://player.kick.com/${username}`;
    } else if (url.includes('kick.com') && !url.includes('player.')) {
        // Convertir URL normal a formato de embed
        const username = url.replace('https://kick.com/', '').replace('?muted=true&autoplay=true', '');
        correctedUrl = `https://player.kick.com/${username}`;
    }
    
    // Solo agregar parámetros esenciales
    if (!correctedUrl.includes('muted=true')) {
        correctedUrl += '?muted=true';
    }
    if (!correctedUrl.includes('autoplay=true')) {
        correctedUrl += '&autoplay=true';
    }
    
    return correctedUrl;
}

// Función para probar diferentes métodos de embedding
function createEmbedAttempts(username) {
    return [
        // Método 1: Formato oficial de Kick
        `https://player.kick.com/${username}?muted=true&autoplay=true`,
        // Método 2: Sin parámetros
        `https://player.kick.com/${username}`,
        // Método 3: Con parámetros adicionales
        `https://player.kick.com/${username}?muted=true&autoplay=true&controls=true`,
        // Método 4: Usando dominio alternativo conocido
        `https://clkick.com/${username}?muted=true&autoplay=true`,
        // Método 5: Formato de embed directo
        `https://kick.com/${username}/embed`
    ];
}

// Función para crear URL de fallback
function createFallbackUrl(url) {
    // Crear URL directa a Kick sin parámetros de embed
    if (url.includes('player.kick.com')) {
        return url.replace('player.kick.com', 'kick.com').replace('?muted=true&autoplay=true', '');
    } else if (url.includes('clkick.com')) {
        return url.replace('clkick.com', 'kick.com').replace('?muted=true&autoplay=true', '');
    }
    return url;
}

// Función para verificar el estado real del streamer usando la API de Kick
async function checkStreamerStatus(username) {
    try {
        const response = await fetch(`https://kick.com/api/v1/channels/${username}`);
        if (response.ok) {
            const data = await response.json();
            return {
                isLive: data.livestream !== null,
                viewerCount: data.livestream?.viewer_count || 0,
                title: data.livestream?.session_title || data.user.username,
                thumbnail: data.livestream?.thumbnail?.src || data.user.profile_pic
            };
        }
    } catch (error) {
        console.log(`Error checking status for ${username}:`, error);
    }
    return {
        isLive: false,
        viewerCount: 0,
        title: username,
        thumbnail: null
    };
}

// Función para crear tarjeta de streamer moderna con estado dinámico
async function createModernStreamerCard(streamer, index) {
    const username = streamer.url.replace('https://player.kick.com/', '').replace('https://kick.com/', '').split('?')[0];
    const fallbackUrl = createFallbackUrl(streamer.url);
    
    // Verificar estado del streamer
    const status = await checkStreamerStatus(username);
    
    return `
        <div class="streamer-card ${index === 0 ? 'active' : ''}" data-streamer="${streamer.title}">
            <div class="modern-streamer-card" onclick="openStreamerInNewTab('${fallbackUrl}')">
                <div class="status-indicator ${status.isLive ? 'online' : 'offline'}">
                    <div class="status-dot"></div>
                    <div class="status-ring"></div>
                </div>
                
                <div class="card-background">
                    ${status.thumbnail ? `
                        <div class="thumbnail-overlay">
                            <img src="${status.thumbnail}" alt="${streamer.title}" 
                                 onerror="this.style.display='none'">
                        </div>
                    ` : ''}
                    <div class="gradient-overlay"></div>
                </div>
                
                <div class="card-content">
                    <div class="streamer-info">
                        <h3 class="streamer-name">${streamer.title}</h3>
                        <p class="streamer-status">${status.isLive ? 'En Vivo' : 'Offline'}</p>
                        ${status.isLive ? `
                            <div class="viewer-count">
                                <i class="fas fa-eye"></i>
                                <span>${status.viewerCount.toLocaleString()} viewers</span>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="action-button">
                        <i class="fas fa-${status.isLive ? 'play' : 'external-link-alt'}"></i>
                    </div>
                </div>
                
                <div class="decorative-elements">
                    <div class="corner-accent top-left"></div>
                    <div class="corner-accent top-right"></div>
                    <div class="corner-accent bottom-left"></div>
                    <div class="corner-accent bottom-right"></div>
                </div>
            </div>
        </div>
    `;
}

// Funciones para manejar iframes
function handleIframeError(iframe, title, fallbackUrl, attemptIndex) {
    console.log(`Iframe error for ${title} - Attempt ${attemptIndex + 1}, trying next method`);
    
    const card = iframe.closest('.streamer-card');
    const allIframes = card.querySelectorAll('iframe');
    const fallback = card.querySelector('.streamer-fallback');
    
    // Ocultar el iframe que falló
    iframe.style.display = 'none';
    
    // Intentar el siguiente iframe
    const nextAttempt = attemptIndex + 1;
    if (nextAttempt < allIframes.length) {
        console.log(`Trying next method for ${title} - Attempt ${nextAttempt + 1}`);
        allIframes[nextAttempt].style.display = 'block';
    } else {
        // Si todos los métodos fallaron, mostrar fallback
        console.log(`All methods failed for ${title}, showing fallback`);
        if (fallback) {
            fallback.style.display = 'flex';
        }
    }
}

function handleIframeLoad(iframe, title, attemptIndex) {
    console.log(`Iframe loaded successfully for ${title} - Attempt ${attemptIndex + 1}`);
    
    const card = iframe.closest('.streamer-card');
    const allIframes = card.querySelectorAll('iframe');
    const fallback = card.querySelector('.streamer-fallback');
    
    // Ocultar todos los otros iframes
    allIframes.forEach((otherIframe, index) => {
        if (index !== attemptIndex) {
            otherIframe.style.display = 'none';
        }
    });
    
    // Asegurar que el iframe exitoso esté visible
    iframe.style.display = 'block';
    
    // Ocultar fallback
    if (fallback) {
        fallback.style.display = 'none';
    }
}

// Función global para abrir streamer en nueva pestaña
window.openStreamerInNewTab = function(url) {
    window.open(url, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
};

// Hacer funciones globales para que funcionen en los eventos inline
window.handleIframeError = handleIframeError;
window.handleIframeLoad = handleIframeLoad;

// Función para limpiar completamente el carousel
function clearStreamerCarousel() {
    const streamersGrid = document.getElementById('streamersGrid');
    const carouselDots = document.getElementById('streamerCarouselDots');
    
    if (streamersGrid) {
        streamersGrid.innerHTML = '';
    }
    if (carouselDots) {
        carouselDots.innerHTML = '';
    }
    
    // Limpiar cualquier referencia en el DOM
    const existingCards = document.querySelectorAll('.streamer-card');
    existingCards.forEach(card => {
        if (card.parentNode) {
            card.parentNode.removeChild(card);
        }
    });
    
    // Limpiar variables globales del carousel
    if (window.autoPlayInterval) {
        clearInterval(window.autoPlayInterval);
        window.autoPlayInterval = null;
    }
    
    console.log('Streamer carousel completely cleared');
}

// Variable para evitar carga múltiple
let isLoadingStreamers = false;
let streamersLoaded = false;

// Función para cargar streamers desde Supabase
async function loadStreamers() {
    // Evitar carga múltiple
    if (isLoadingStreamers || streamersLoaded) {
        console.log('Streamers already loading or loaded, skipping...');
        return;
    }
    
    isLoadingStreamers = true;
    
    const streamersGrid = document.getElementById('streamersGrid');
    const carouselDots = document.getElementById('streamerCarouselDots');

    if (!streamersGrid || !carouselDots) {
        console.log('Streamers carousel elements not found');
        isLoadingStreamers = false;
        return;
    }

    try {
        // Limpiar COMPLETAMENTE el contenido anterior
        clearStreamerCarousel();
        
        // Mostrar estado de carga
        streamersGrid.innerHTML = `
            <div class="streamer-card loading">
                <div class="streamer-icon">
                    <i class="fas fa-spinner fa-spin"></i>
                </div>
                <h3>Cargando streamers...</h3>
                <p>Por favor espera mientras cargamos los streamers en vivo.</p>
            </div>
        `;

        // Obtener streamers activos desde Supabase
        const { data: streamers, error } = await supabase
            .from('dynamic_content')
            .select('*')
            .eq('content_type', 'streamer')
            .eq('status', 'active')
            .order('is_featured', { ascending: false })
            .order('created_at', { ascending: false });

        console.log('Streamers query result:', { streamers, error });

        if (error) {
            console.error('Supabase query error:', error);
            throw error;
        }

        if (streamers.length === 0) {
            streamersGrid.innerHTML = `
                <div class="streamer-card no-streamers">
                    <div class="streamer-icon">
                        <i class="fas fa-video-slash"></i>
                    </div>
                    <h3>No hay streamers en vivo</h3>
                    <p>Vuelve pronto para ver a nuestros increíbles streamers.</p>
                </div>
            `;
            carouselDots.innerHTML = '';
            return;
        }

        // Renderizar streamers con manejo de errores
        // Limpiar completamente antes de renderizar
        streamersGrid.innerHTML = '';
        
        // Crear tarjetas modernas de forma asíncrona
        const cardPromises = streamers.map((streamer, index) => 
            createModernStreamerCard(streamer, index)
        );
        
        const cardHTMLs = await Promise.all(cardPromises);
        streamersGrid.innerHTML = cardHTMLs.join('');

        // Actualizar dots del carrusel
        carouselDots.innerHTML = streamers.map((_, index) => `
            <span class="dot ${index === 0 ? 'active' : ''}" onclick="window.currentSlide(${index + 1})"></span>
        `).join('');

        // Marcar como cargado
        streamersLoaded = true;
        
        console.log(`Rendered ${streamers.length} unique streamers`);

        // Initialize new carousel after content loads
        setTimeout(() => {
            if (typeof window.setupStreamerCarousel === 'function') {
                window.setupStreamerCarousel();
            } else {
                console.warn('setupStreamerCarousel function not found');
            }
        }, 100); // Pequeño delay para asegurar que los elementos se rendericen

    } catch (error) {
        console.error('Error loading streamers:', error);
        streamersGrid.innerHTML = `
            <div class="streamer-card error">
                <div class="streamer-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <h3>Error al cargar streamers</h3>
                <p>No pudimos cargar los streamers en este momento. Intenta de nuevo más tarde.</p>
            </div>
        `;
        carouselDots.innerHTML = '';
    } finally {
        // Resetear la variable de carga
        isLoadingStreamers = false;
    }
}

// Cargar streamers cuando el DOM esté completamente cargado
// Solo ejecutar una vez
let pageLoaded = false;

function initializeStreamers() {
    if (pageLoaded) {
        console.log('Page already loaded, skipping streamer initialization');
        return;
    }
    
    pageLoaded = true;
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadStreamers);
    } else {
        // DOM ya está cargado
        loadStreamers();
    }
}

// Inicializar inmediatamente
initializeStreamers();

// Exportar para que pueda ser llamado desde otros módulos si es necesario
export { loadStreamers };
