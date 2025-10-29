// Admin Authentication System with Supabase
import { auth } from './supabase-config.js';

class AdminAuth {
    constructor() {
        this.init();
    }

    async init() {
        // Check if user is already logged in
        const session = await this.checkSession();
        if (session) {
            this.redirectToDashboard();
        }

        // Setup login form
        this.setupLoginForm();
    }

    setupLoginForm() {
        const loginForm = document.getElementById('adminLoginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    async handleLogin() {
        const email = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Simple validation
        if (!email || !password) {
            this.showError('Por favor, completa todos los campos');
            return;
        }

        try {
            this.showLoading(true);
            const result = await auth.loginAdmin(email, password);
            
            // Update last login in database
            await this.updateLastLogin(result.user.id);

            // Store only remember me preference (no session data)
            if (rememberMe) {
                localStorage.setItem('adminRememberMe', 'true');
            } else {
                localStorage.removeItem('adminRememberMe');
            }

            this.showSuccess('Inicio de sesión exitoso');
            setTimeout(() => {
                this.redirectToDashboard();
            }, 1000);

        } catch (error) {
            console.error('Login error:', error);
            this.showError(error.message || 'Error al iniciar sesión');
        } finally {
            this.showLoading(false);
        }
    }

    async updateLastLogin(userId) {
        try {
            const { error } = await supabase
                .from('admin_profiles')
                .update({ last_login: new Date().toISOString() })
                .eq('user_id', userId);
            
            if (error) {
                console.error('Error updating last login:', error);
            }
        } catch (error) {
            console.error('Error updating last login:', error);
        }
    }

    async logout() {
        try {
            await auth.logoutAdmin();
            localStorage.removeItem('adminRememberMe');
            sessionStorage.clear();
            window.location.href = 'admin-login.html';
        } catch (error) {
            console.error('Logout error:', error);
            // Force logout even if Supabase logout fails
            localStorage.removeItem('adminRememberMe');
            sessionStorage.clear();
            window.location.href = 'admin-login.html';
        }
    }

    async checkSession() {
        try {
            // Check session directly with Supabase (no localStorage)
            const supabaseSession = await auth.checkAdminSession();
            if (!supabaseSession) {
                return false;
            }

            return supabaseSession;
        } catch (error) {
            console.error('Session check error:', error);
            return false;
        }
    }

    redirectToDashboard() {
        window.location.href = 'admin-dashboard.html';
    }

    showLoading(show) {
        const submitBtn = document.querySelector('.btn-login');
        if (submitBtn) {
            if (show) {
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Iniciando sesión...';
                submitBtn.disabled = true;
            } else {
                submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Iniciar Sesión';
                submitBtn.disabled = false;
            }
        }
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type) {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? 'rgba(255, 107, 107, 0.9)' : 'rgba(0, 156, 0, 0.9)'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            backdrop-filter: blur(10px);
            border: 1px solid ${type === 'error' ? 'rgba(255, 107, 107, 0.3)' : 'rgba(0, 156, 0, 0.3)'};
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize authentication system
document.addEventListener('DOMContentLoaded', () => {
    new AdminAuth();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .notification-content i {
        font-size: 1.2rem;
    }
`;
document.head.appendChild(style);
