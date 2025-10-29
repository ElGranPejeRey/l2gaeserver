// Downloads Loader - Loads downloads dynamically from Supabase or localStorage
// This script replaces the static downloads in index.html with dynamic content

import { supabase } from './supabase-config.js';

let downloadsLoaded = false;
let isLoadingDownloads = false;

// Load downloads from Supabase or localStorage cache
async function loadDownloads(forceReload = false) {
    console.log('🔄 loadDownloads called with forceReload:', forceReload);
    console.log('Current state - downloadsLoaded:', downloadsLoaded, 'isLoadingDownloads:', isLoadingDownloads);
    
    if (isLoadingDownloads) {
        console.log('⚠️ Downloads are already loading, skipping...');
        return;
    }
    
    if (downloadsLoaded && !forceReload) {
        console.log('⚠️ Downloads already loaded. Call loadDownloads(true) to force reload.');
        return;
    }
    
    console.log('✅ Proceeding with load...');
    isLoadingDownloads = true;
    
    try {
        let downloads = [];

        // Try to load from Supabase first
        try {
            console.log('🔄 Loading downloads from Supabase...');
            const { data: supabaseDownloads, error } = await supabase
                .from('downloads')
                .select('*')
                .eq('is_active', true)
                .order('sort_order', { ascending: true });

            if (!error && supabaseDownloads && supabaseDownloads.length > 0) {
                // Map Supabase format to our format
                downloads = supabaseDownloads.map(d => ({
                    id: d.id,
                    title: d.title,
                    description: d.description || '',
                    url: d.file_url || '',
                    size: d.file_size || '',
                    status: d.is_active ? 'active' : 'inactive',
                    order: d.sort_order || 0
                }));
                console.log('✅ Loaded downloads from Supabase:', downloads.length);
            }
        } catch (error) {
            console.log('⚠️ Error loading from Supabase (may not be configured):', error);
        }

        // Fallback to static data if Supabase doesn't have any
        if (downloads.length === 0) {
            downloads = [
                {
                    id: 1,
                    title: 'Cliente del Juego (opción 1)',
                    description: 'Descarga el cliente completo de L2 Interlude',
                    url: 'https://drive.google.com/file/d/1yEQZ9eoTl-YixE-SDi7eHVktDEfUc05e/view?fbclid=PAdGRleANNI6JleHRuA2FlbQIxMQABp477HNzTeaZcdTLxowvLx1rS8JxMzKRtfWECmHIapvRBG9FyEbm4LQkwFVmA_aem_On-m_LgCSfj82CgN2IdxYw',
                    size: '6.29 GB',
                    status: 'active',
                    order: 1
                },
                {
                    id: 2,
                    title: 'Cliente del Juego (opción 2)',
                    description: 'Parche específico para nuestro servidor',
                    url: 'https://drive.google.com/file/d/1Dr6_XrF6JejZ-whBA8-XK0CzfnBAsquT/view',
                    size: '45 MB',
                    status: 'active',
                    order: 2
                },
                {
                    id: 3,
                    title: 'Cliente del Juego (opción 3)',
                    description: 'Calculadora de stats y herramientas útiles',
                    url: 'https://www.mediafire.com/file/vndf183ovxxtle8/L2Gae_Cliente_Completo.zip/file',
                    size: '6.29 GB',
                    status: 'active',
                    order: 3
                }
            ];
            console.log('⚠️ Using static downloads data');
        }

        // Apply cached edits from localStorage
        try {
            const cachedDownloads = JSON.parse(localStorage.getItem('cached_downloads') || '{}');
            if (Object.keys(cachedDownloads).length > 0) {
                console.log('📦 Applying cached downloads:', Object.keys(cachedDownloads).length);
                downloads = downloads.map(download => {
                    const cached = cachedDownloads[String(download.id)];
                    if (cached) {
                        console.log('✅ Applying cached changes to download:', download.id);
                        return { ...download, ...cached };
                    }
                    return download;
                });
            }
        } catch (error) {
            console.error('❌ Error applying cache:', error);
        }

        // Filter only active downloads
        downloads = downloads.filter(d => d.status === 'active');

        if (downloads.length === 0) {
            console.log('⚠️ No active downloads found');
            return;
        }

        console.log('✅ Final downloads to display:', downloads.length);

        // Find the downloads container
        const downloadsGrid = document.querySelector('#descargas .download-grid');
        if (!downloadsGrid) {
            console.error('❌ Downloads container (#descargas .download-grid) not found');
            return;
        }

        console.log('🎯 Found container, clearing existing downloads...');

        // Clear existing static downloads
        downloadsGrid.innerHTML = '';
        console.log('🗑️ Cleared container, old content removed');

        // Render dynamic downloads
        downloads.forEach((download, index) => {
            console.log(`📝 Creating download card ${index + 1}:`, download);
            const downloadCard = createDownloadCardElement(download);
            downloadsGrid.appendChild(downloadCard);
            console.log(`✅ Download card ${index + 1} appended to container`);
        });

        console.log(`✅ All ${downloads.length} download cards added to DOM`);
        downloadsLoaded = true;
        console.log('✅ Downloads loaded successfully');

    } catch (error) {
        console.error('❌ Error in loadDownloads:', error);
    } finally {
        isLoadingDownloads = false;
    }
}

// Create download card element
function createDownloadCardElement(download) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'download-card';
    cardDiv.setAttribute('data-download-id', download.id);
    
    // Format size text
    const sizeText = download.size ? ` (${download.size})` : '';
    
    cardDiv.innerHTML = `
        <div class="download-icon">
            <i class="fas fa-download"></i>
        </div>
        <h3>${escapeHtml(download.title)}</h3>
        <p>${escapeHtml(download.description)}</p>
        <a href="${escapeHtml(download.url)}" target="_blank" class="btn-download">
            Descargar${sizeText ? sizeText : ''}
        </a>
    `;
    
    return cardDiv;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize downloads when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🔄 Downloads Loader: DOM Content Loaded');
    console.log('📍 Current page:', window.location.pathname);
    
    // Check if we're on the main index page
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname === '') {
        console.log('✅ On main index page, loading downloads...');
        
        // Wait a bit for other scripts to initialize
        setTimeout(() => {
            loadDownloads();
        }, 1000);
    } else {
        console.log('⚠️ Not on main index page, skipping downloads load');
    }
});

// Export functions for global access
window.loadDownloads = function(forceReload = false) {
    return loadDownloads(forceReload);
};

window.resetDownloads = function() {
    console.log('🔄 Resetting downloads...');
    downloadsLoaded = false;
    isLoadingDownloads = false;
    loadDownloads(true);
};

// Force reload function for admin changes
window.reloadDownloads = function() {
    console.log('🔄 Force reloading downloads...');
    console.log('Current state - downloadsLoaded:', downloadsLoaded, 'isLoadingDownloads:', isLoadingDownloads);
    downloadsLoaded = false;
    isLoadingDownloads = false;
    console.log('Calling loadDownloads(true)...');
    loadDownloads(true);
    console.log('loadDownloads called');
};


