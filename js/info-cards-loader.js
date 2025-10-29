// Info Cards Loader - Loads information cards dynamically from Supabase
// This script replaces the static info cards in index.html with dynamic content

import { supabase } from './supabase-config.js';

let infoCardsLoaded = false;
let isLoadingInfoCards = false;

// Load info cards from Supabase
async function loadInfoCards(forceReload = false) {
    console.log('🔄 loadInfoCards called with forceReload:', forceReload);
    console.log('Current state - infoCardsLoaded:', infoCardsLoaded, 'isLoadingInfoCards:', isLoadingInfoCards);
    
    if (isLoadingInfoCards) {
        console.log('⚠️ Info cards are already loading, skipping...');
        return;
    }
    
    if (infoCardsLoaded && !forceReload) {
        console.log('⚠️ Info cards already loaded. Call loadInfoCards(true) to force reload.');
        return;
    }
    
    console.log('✅ Proceeding with load...');
    isLoadingInfoCards = true;
    
    try {
        console.log('🔄 Loading info cards from Supabase...');
        
        const { data: infoCards, error } = await supabase
            .from('info_cards')
            .select('*')
            .eq('status', 'active')
            .order('display_order', { ascending: true });
        
        if (error) {
            console.error('❌ Error loading info cards:', error);
            return;
        }
        
        if (!infoCards || infoCards.length === 0) {
            console.log('⚠️ No info cards found in database');
            return;
        }
        
        console.log('✅ Loaded info cards:', infoCards.length);
        console.log('📋 Cards data:', infoCards);
        
        // Find the info cards container - correct selector for server information cards
        const infoCardsContainer = document.querySelector('#informacion .carousel-track');
        if (!infoCardsContainer) {
            console.error('❌ Info cards container (#informacion .carousel-track) not found');
            return;
        }
        
        console.log('🎯 Found container, clearing existing cards...');
        
        // Clear existing static cards
        infoCardsContainer.innerHTML = '';
        console.log('🗑️ Cleared container, old content removed');
        
        // Render dynamic info cards
        infoCards.forEach((card, index) => {
            console.log(`📝 Creating card ${index + 1}:`, card);
            const cardElement = createInfoCardElement(card, index === 0);
            infoCardsContainer.appendChild(cardElement);
            console.log(`✅ Card ${index + 1} appended to container`);
        });
        
        console.log(`✅ All ${infoCards.length} cards added to DOM`);
        
        console.log('🎨 Cards rendered, reinitializing carousel...');
        
        // Reinitialize info carousel after loading dynamic content
        setTimeout(() => {
            console.log('🔄 Reinitializing info carousel...');
            
            // Re-query elements after dynamic content is loaded
            const newInfoSlides = document.querySelectorAll('#informacion .info-card');
            const newInfoDots = document.querySelectorAll('#informacion .dot');
            const newInfoTrack = document.querySelector('#informacion .carousel-track');
            
            console.log('📊 Found elements:', {
                slides: newInfoSlides.length,
                dots: newInfoDots.length,
                track: !!newInfoTrack
            });
            
            // Reset carousel state to middle slide
            const middleIndex = Math.floor(newInfoSlides.length / 2);
            
            if (window.currentInfoSlideIndex !== undefined) {
                window.currentInfoSlideIndex = middleIndex;
            }
            
            // Initialize carousel if functions exist
            if (typeof window.showInfoSlide === 'function') {
                window.showInfoSlide(middleIndex);
                console.log('✅ Info carousel reinitialized with middle slide');
            } else {
                console.log('⚠️ showInfoSlide function not found');
            }
        }, 200);
        
        infoCardsLoaded = true;
        console.log('✅ Info cards loaded successfully');
        
    } catch (error) {
        console.error('❌ Error in loadInfoCards:', error);
    } finally {
        isLoadingInfoCards = false;
    }
}

// Create info card element
function createInfoCardElement(card, isActive = false) {
    const cardDiv = document.createElement('div');
    cardDiv.className = `info-card ${isActive ? 'active' : ''}`;
    
    const itemsHtml = card.items.map(item => `<li>${item}</li>`).join('');
    
    cardDiv.innerHTML = `
        <div class="info-icon">
            <i class="${card.icon}"></i>
        </div>
        <h3>${card.title}</h3>
        <ul>
            ${itemsHtml}
        </ul>
    `;
    
    return cardDiv;
}

// Initialize info cards when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🔄 Info Cards Loader: DOM Content Loaded');
    console.log('📍 Current page:', window.location.pathname);
    
    // Check if we're on the main index page
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        console.log('✅ On main index page, loading info cards...');
        
        // Wait a bit for other scripts to initialize
        setTimeout(() => {
            loadInfoCards();
        }, 1000); // Increased timeout to ensure other scripts are loaded
    } else {
        console.log('⚠️ Not on main index page, skipping info cards load');
    }
});

// Export functions for global access
window.loadInfoCards = function(forceReload = false) {
    return loadInfoCards(forceReload);
};

window.resetInfoCards = function() {
    console.log('🔄 Resetting info cards...');
    infoCardsLoaded = false;
    isLoadingInfoCards = false;
    loadInfoCards(true);
};

// Force reload function for admin changes
window.reloadInfoCards = function() {
    console.log('🔄 Force reloading info cards...');
    console.log('Current state - infoCardsLoaded:', infoCardsLoaded, 'isLoadingInfoCards:', isLoadingInfoCards);
    infoCardsLoaded = false;
    isLoadingInfoCards = false;
    console.log('Calling loadInfoCards(true)...');
    loadInfoCards(true);
    console.log('loadInfoCards called');
};