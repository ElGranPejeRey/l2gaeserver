// Simple logout function that works without modules
async function logout() {
    try {
        // Check if Supabase is available
        if (typeof window.supabase !== 'undefined') {
            await window.supabase.auth.signOut();
        }
        
        // Clear all local storage
        localStorage.clear();
        sessionStorage.clear();
        
        // Redirect to login page
        window.location.href = 'admin-login.html';
        
    } catch (error) {
        console.error('Logout error:', error);
        // Force logout even if there's an error
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = 'admin-login.html';
    }
}

// Make logout function globally available
window.logout = logout;






