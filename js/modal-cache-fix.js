// Modal Cache Fix - Ensures the help modal works regardless of cache issues
// This script provides fallback functionality for the help modal

(function() {
    'use strict';
    
    // Force modal styles to be applied
    function forceModalStyles() {
        const modal = document.getElementById('helpModal');
        if (modal) {
            // Apply critical styles directly via JavaScript (but don't force display: none)
            modal.style.cssText = `
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100% !important;
                height: 100% !important;
                z-index: 999999 !important;
                background: rgba(0, 0, 0, 0.9) !important;
                backdrop-filter: blur(8px) !important;
                -webkit-backdrop-filter: blur(8px) !important;
            `;
            
            const modalContent = modal.querySelector('.modal-content');
            if (modalContent) {
                modalContent.style.cssText = `
                    position: relative !important;
                    margin: 1% auto !important;
                    width: 98% !important;
                    height: 98vh !important;
                    background: linear-gradient(135deg, #0a0e27, #141932) !important;
                    border-radius: 20px !important;
                    border: 2px solid #8a2be2 !important;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.8) !important;
                `;
            }
            
            const modalBody = modal.querySelector('.modal-body');
            if (modalBody) {
                modalBody.style.cssText = `
                    display: grid !important;
                    grid-template-columns: 1.2fr 0.8fr !important;
                    gap: 40px !important;
                    padding: 40px !important;
                    height: calc(98vh - 80px) !important;
                `;
            }
        }
    }
    
    // Enhanced openHelpModal function
    function openHelpModal() {
        const modal = document.getElementById('helpModal');
        if (modal) {
            // Force styles first
            forceModalStyles();
            
            // Show modal with multiple methods to ensure it works
            modal.style.display = 'block';
            modal.style.visibility = 'visible';
            modal.style.opacity = '1';
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
            
            // Ensure video is properly sized
            const video = modal.querySelector('iframe');
            if (video) {
                video.style.cssText = `
                    position: absolute !important;
                    top: 0 !important;
                    left: 0 !important;
                    width: 100% !important;
                    height: 100% !important;
                    border: none !important;
                    border-radius: 15px !important;
                `;
            }
            
            // Debug: Log to console
            console.log('Help modal opened successfully');
        } else {
            console.error('Help modal not found!');
        }
    }
    
    // Enhanced closeHelpModal function
    function closeHelpModal() {
        console.log('closeHelpModal called from modal-cache-fix.js');
        const modal = document.getElementById('helpModal');
        if (modal) {
            modal.style.display = 'none';
            modal.style.visibility = 'hidden';
            modal.style.opacity = '0';
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
            console.log('Help modal closed successfully from modal-cache-fix.js');
        } else {
            console.error('Modal not found in modal-cache-fix.js');
        }
    }
    
    // Make functions globally available
    window.openHelpModal = openHelpModal;
    window.closeHelpModal = closeHelpModal;
    
    // Test function to verify modal functionality
    window.testModal = function() {
        console.log('Testing modal functionality...');
        const modal = document.getElementById('helpModal');
        if (modal) {
            console.log('Modal found:', modal);
            console.log('Modal display:', modal.style.display);
            console.log('Modal classes:', modal.className);
            openHelpModal();
        } else {
            console.error('Modal not found!');
        }
    };
    
    // Test function to verify close functionality
    window.testCloseModal = function() {
        console.log('Testing close modal functionality...');
        const modal = document.getElementById('helpModal');
        if (modal) {
            console.log('Modal found for closing:', modal);
            console.log('Modal display before close:', modal.style.display);
            closeHelpModal();
            console.log('Modal display after close:', modal.style.display);
        } else {
            console.error('Modal not found for closing!');
        }
    };
    
    // Test function to verify download links
    window.testDownloadLinks = function() {
        console.log('Testing download links...');
        const downloadLinks = document.querySelectorAll('.btn-download');
        console.log('Found download links:', downloadLinks.length);
        
        downloadLinks.forEach((link, index) => {
            console.log(`Download link ${index + 1}:`, {
                href: link.href,
                target: link.target,
                text: link.textContent,
                classes: link.className,
                style: link.style.cssText
            });
            
            // Test if link is clickable
            const rect = link.getBoundingClientRect();
            console.log(`Link ${index + 1} position:`, {
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                visible: rect.width > 0 && rect.height > 0
            });
        });
    };
    
    // Apply styles on page load
    document.addEventListener('DOMContentLoaded', function() {
        console.log('Modal cache fix script loaded');
        
        // Check if modal exists
        const modal = document.getElementById('helpModal');
        if (modal) {
            console.log('Help modal found in DOM');
            forceModalStyles();
            
            // Add direct event listener to close button
            const closeButton = modal.querySelector('.close');
            if (closeButton) {
                console.log('Close button found, adding event listener');
                closeButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Close button clicked directly!');
                    closeHelpModal();
                });
            } else {
                console.error('Close button NOT found!');
            }
        } else {
            console.error('Help modal NOT found in DOM!');
        }
        
        // Check download links
        const downloadLinks = document.querySelectorAll('.btn-download');
        console.log('Found download links:', downloadLinks.length);
        
        downloadLinks.forEach((link, index) => {
            console.log(`Download link ${index + 1}:`, {
                href: link.href,
                target: link.target,
                text: link.textContent,
                classes: link.className
            });
            
            // Add click event listener for debug
            link.addEventListener('click', function(e) {
                console.log(`Download link ${index + 1} clicked!`, {
                    href: this.href,
                    target: this.target
                });
            });
        });
        
        // Add event listeners for modal close
        document.addEventListener('click', function(e) {
            const modal = document.getElementById('helpModal');
            if (modal && e.target === modal) {
                closeHelpModal();
            }
        });
        
        // Close on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const modal = document.getElementById('helpModal');
                if (modal && modal.style.display === 'block') {
                    closeHelpModal();
                }
            }
        });
    });
    
    // Force styles on window resize
    window.addEventListener('resize', function() {
        forceModalStyles();
    });
    
})();
