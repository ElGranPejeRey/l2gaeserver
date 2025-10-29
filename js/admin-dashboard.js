// Admin Dashboard System with Supabase
import { auth, supabase } from './supabase-config.js';

class AdminDashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.init();
    }

    async init() {
        // Check authentication with Supabase
        const session = await this.checkSession();
        if (!session) {
            window.location.href = 'admin-login.html';
            return;
        }

        this.setupEventListeners();
        this.loadDashboardData();
        this.setupSidebar();
        this.loadEventsList();
        this.loadDownloadsList();
        this.loadInfoCardsList();
    }

    async checkSession() {
        try {
            // Check session directly with Supabase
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

    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Sidebar menu items
        const menuItems = document.querySelectorAll('.menu-item');
        console.log('Found menu items:', menuItems.length);
        
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.dataset.section;
                console.log('Menu item clicked:', section);
                this.switchSection(section);
            });
        });

        // Sidebar toggle
        const sidebarToggle = document.querySelector('.sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('editModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    async setupSidebar() {
        // Set admin name from Supabase session
        const adminName = document.getElementById('adminName');
        if (adminName) {
            try {
                const session = await this.checkSession();
                if (session && session.profile) {
                    adminName.textContent = session.profile.full_name || session.profile.email;
                }
            } catch (error) {
                console.error('Error setting up sidebar:', error);
            }
        }
    }

    async loadEventsList() {
        const eventsList = document.getElementById('eventsList');
        if (!eventsList) return;

        try {
            // Show loading state
            eventsList.innerHTML = `
                <div class="loading-events">
                    <i class="fas fa-spinner fa-spin"></i>
                    Cargando eventos...
                </div>
            `;

            // Fetch events from Supabase
            const { data: events, error } = await supabase
                .from('dynamic_content')
                .select('*')
                .eq('content_type', 'event')
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            if (events.length === 0) {
                eventsList.innerHTML = `
                    <div class="no-events">
                        <i class="fas fa-calendar-alt"></i>
                        No hay eventos creados aún
                    </div>
                `;
                return;
            }

            // Render events
            eventsList.innerHTML = events.map(event => this.createEventItem(event)).join('');
            
        } catch (error) {
            console.error('Error loading events:', error);
            eventsList.innerHTML = `
                <div class="no-events">
                    <i class="fas fa-exclamation-triangle"></i>
                    Error al cargar eventos
                </div>
            `;
        }
    }

    createEventItem(event) {
        const eventDate = event.event_date ? new Date(event.event_date).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }) : 'Sin fecha';

        const statusLabels = {
            'active': 'Activo',
            'scheduled': 'Programado',
            'completed': 'Finalizado'
        };

        const typeLabels = {
            'pvp': 'PvP',
            'pve': 'PvE',
            'social': 'Social',
            'especial': 'Especial'
        };

        return `
            <div class="event-item">
                <div class="event-header">
                    <h4 class="event-title">${event.title}</h4>
                    <span class="event-status ${event.status}">${statusLabels[event.status] || event.status}</span>
                </div>
                <div class="event-meta">
                    <div class="event-meta-item">
                        <i class="fas fa-calendar"></i>
                        ${eventDate}
                    </div>
                    <div class="event-meta-item">
                        <i class="fas fa-tag"></i>
                        ${typeLabels[event.event_type] || event.event_type}
                    </div>
                    <div class="event-meta-item">
                        <i class="fas fa-star"></i>
                        ${event.is_featured ? 'Destacado' : 'Normal'}
                    </div>
                </div>
                <div class="event-description">
                    ${event.description || 'Sin descripción'}
                </div>
                <div class="event-actions">
                    <button class="btn-edit-event" onclick="editEvent('${event.id}')">
                        <i class="fas fa-edit"></i>
                        Editar
                    </button>
                    <button class="btn-delete-event" onclick="deleteEvent('${event.id}')">
                        <i class="fas fa-trash"></i>
                        Eliminar
                    </button>
                </div>
            </div>
        `;
    }

    switchSection(section) {
        console.log('Switching to section:', section);
        
        try {
            // Update active menu item
            document.querySelectorAll('.menu-item').forEach(item => {
                item.classList.remove('active');
            });
            
            const menuItem = document.querySelector(`[data-section="${section}"]`);
            if (menuItem) {
                menuItem.classList.add('active');
                console.log('Menu item activated:', section);
            } else {
                console.error('Menu item not found for section:', section);
                return;
            }

            // Update active content section
            document.querySelectorAll('.content-section').forEach(contentSection => {
                contentSection.classList.remove('active');
            });
            
            const contentElement = document.getElementById(`${section}-section`);
            if (contentElement) {
                contentElement.classList.add('active');
                console.log('Content section activated:', section);
            } else {
                console.error('Content section not found for:', section);
                return;
            }

            // Update page title
            const pageTitle = document.getElementById('pageTitle');
            if (pageTitle) {
                const titles = {
                    'dashboard': 'Dashboard',
                    'content': 'Gestión de Contenido',
                    'streamers': 'Streamers',
                    'info-cards': 'Tarjetas de Información',
                    'downloads': 'Descargas',
                    'donations': 'Donaciones',
                    'settings': 'Configuración'
                };
                pageTitle.textContent = titles[section] || section;
            }

            this.currentSection = section;

            // Load section-specific data
            this.loadSectionData(section);
            
            console.log('Section switch completed successfully:', section);
        } catch (error) {
            console.error('Error switching section:', error);
        }
    }

    loadSectionData(section) {
        switch (section) {
            case 'streamers':
                this.loadStreamersList();
                break;
            case 'info-cards':
                this.loadInfoCardsList();
                break;
            case 'downloads':
                if (typeof loadDownloadsList === 'function') {
                    loadDownloadsList();
                }
                break;
            case 'donations':
                // Load donations data if needed
                break;
            case 'settings':
                // Load settings data if needed
                break;
        }
    }

    loadDashboardData() {
        // Load dashboard statistics
        this.loadStats();
        this.loadTrafficChart();
        this.loadStreamersList();
    }

    loadStats() {
        // Simulate loading stats from API
        const stats = {
            visits: Math.floor(Math.random() * 1000) + 500,
            downloads: Math.floor(Math.random() * 100) + 50,
            donations: Math.floor(Math.random() * 5000) + 1000,
            users: Math.floor(Math.random() * 200) + 100
        };

        // Update stat cards
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach((card, index) => {
            const statValue = card.querySelector('h3');
            const values = [stats.visits, stats.downloads, `$${stats.donations}`, stats.users];
            if (statValue) {
                statValue.textContent = values[index];
            }
        });
    }

    loadTrafficChart() {
        // Simple chart implementation
        const canvas = document.getElementById('trafficChart');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            const width = canvas.width = 400;
            const height = canvas.height = 200;

            // Clear canvas
            ctx.clearRect(0, 0, width, height);

            // Draw simple line chart
            ctx.strokeStyle = '#009c00';
            ctx.lineWidth = 3;
            ctx.beginPath();

            const data = [50, 80, 60, 90, 70, 100, 85];
            const stepX = width / (data.length - 1);
            const maxValue = Math.max(...data);

            data.forEach((value, index) => {
                const x = index * stepX;
                const y = height - (value / maxValue) * height;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });

            ctx.stroke();

            // Draw points
            ctx.fillStyle = '#009c00';
            data.forEach((value, index) => {
                const x = index * stepX;
                const y = height - (value / maxValue) * height;
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                ctx.fill();
            });
        }
    }

    loadStreamers() {
        const streamersData = [
            { name: 'Streamer1', platform: 'Twitch', url: 'https://twitch.tv/streamer1', status: 'Activo' },
            { name: 'Streamer2', platform: 'YouTube', url: 'https://youtube.com/streamer2', status: 'Activo' },
            { name: 'Streamer3', platform: 'Facebook', url: 'https://facebook.com/streamer3', status: 'Inactivo' }
        ];

        const tbody = document.getElementById('streamersTableBody');
        if (tbody) {
            tbody.innerHTML = streamersData.map(streamer => `
                <tr>
                    <td>${streamer.name}</td>
                    <td>${streamer.platform}</td>
                    <td><a href="${streamer.url}" target="_blank">${streamer.url}</a></td>
                    <td><span class="status ${streamer.status.toLowerCase()}">${streamer.status}</span></td>
                    <td>
                        <button class="btn-edit" onclick="editStreamer('${streamer.name}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" onclick="deleteStreamer('${streamer.name}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    loadDownloads() {
        // Load downloads data
        console.log('Loading downloads data...');
    }

    loadDonations() {
        // Load donations data
        console.log('Loading donations data...');
    }

    loadSettings() {
        // Load settings data
        console.log('Loading settings data...');
    }

    toggleSidebar() {
        const sidebar = document.querySelector('.admin-sidebar');
        sidebar.classList.toggle('active');
    }

    // Modal functions
    openModal(title, content) {
        console.log('openModal called with title:', title);
        const modal = document.getElementById('editModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');

        if (!modal || !modalTitle || !modalBody) {
            console.error('Modal elements not found');
            return;
        }

        modalTitle.textContent = title;
        modalBody.innerHTML = content;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        console.log('Modal opened successfully');
    }

    closeModal() {
        const modal = document.getElementById('editModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    async logout() {
        try {
            await auth.logoutAdmin();
            localStorage.removeItem('adminRememberMe');
            sessionStorage.clear();
            window.location.href = 'admin-login.html';
        } catch (error) {
            console.error('Logout error:', error);
            localStorage.removeItem('adminRememberMe');
            sessionStorage.clear();
            window.location.href = 'admin-login.html';
        }
    }
}

// Global functions for HTML onclick events
async function logout() {
    try {
        // Import Supabase auth directly
        const { createClient } = await import('https://cdn.skypack.dev/@supabase/supabase-js@2');
        
        const supabaseUrl = 'https://iwcyizqdfdoaajyoqnwy.supabase.co';
        const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3Y3lpenFkZmRvYWFqeW9xbnd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzOTQ4MTMsImV4cCI6MjA3Njk3MDgxM30.1ReLIw44gBQ4cYNsgRiAMGaFRZOLjnNKCxRlCl-ZXuI';
        
        const supabase = createClient(supabaseUrl, supabaseKey);
        
        // Sign out from Supabase
        await supabase.auth.signOut();
        
        // Clear local storage
        localStorage.removeItem('adminRememberMe');
        sessionStorage.clear();
        
        // Redirect to login
        window.location.href = 'admin-login.html';
        
    } catch (error) {
        console.error('Logout error:', error);
        // Force logout even if Supabase logout fails
        localStorage.removeItem('adminRememberMe');
        sessionStorage.clear();
        window.location.href = 'admin-login.html';
    }
}

function addContent() {
    const content = `
        <form class="content-form">
            <div class="form-group">
                <label for="contentTitle">Título</label>
                <input type="text" id="contentTitle" required>
            </div>
            <div class="form-group">
                <label for="contentDescription">Descripción</label>
                <textarea id="contentDescription" rows="4" required></textarea>
            </div>
            <div class="form-group">
                <label for="contentImage">Imagen</label>
                <input type="file" id="contentImage" accept="image/*">
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">Guardar</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    window.adminDashboard.openModal('Agregar Contenido', content);
}

// Make editContent globally available
window.editContent = function(type, editId = null, editData = null) {
    console.log('editContent called with type:', type, 'editId:', editId, 'editData:', editData);
    let content = '';
    let title = 'Editar Contenido';
    
    if (type === 'events') {
        title = editId ? 'Editar Evento' : 'Agregar Evento';
        
        // Pre-fill form data if editing
        const eventTitle = editData ? (editData.title || '').replace(/"/g, '&quot;') : '';
        const eventDescription = editData ? (editData.description || '').replace(/"/g, '&quot;') : '';
        const eventDate = editData && editData.event_date ? new Date(editData.event_date).toISOString().slice(0, 16) : '';
        const eventType = editData ? editData.event_type : 'pvp';
        const eventRewards = editData ? (editData.content || '').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';
        const eventStatus = editData ? editData.status : 'active';
        const eventPriority = editData ? editData.priority : 0;
        const eventFeatured = editData ? editData.is_featured : false;
        
        content = `
            <form class="events-form" id="eventsForm">
                <div class="form-group">
                    <label for="eventTitle">Título del Evento</label>
                    <input type="text" id="eventTitle" placeholder="Ej: Evento PvP Semanal" value="${eventTitle}" required>
                </div>
                <div class="form-group">
                    <label for="eventDescription">Descripción del Evento</label>
                    <textarea id="eventDescription" rows="4" placeholder="Describe los detalles del evento..." required>${eventDescription}</textarea>
                </div>
                <div class="form-group">
                    <label for="eventDate">Fecha del Evento</label>
                    <input type="datetime-local" id="eventDate" value="${eventDate}">
                </div>
                <div class="form-group">
                    <label for="eventType">Tipo de Evento</label>
                    <select id="eventType">
                        <option value="pvp" ${eventType === 'pvp' ? 'selected' : ''}>PvP</option>
                        <option value="pve" ${eventType === 'pve' ? 'selected' : ''}>PvE</option>
                        <option value="social" ${eventType === 'social' ? 'selected' : ''}>Social</option>
                        <option value="especial" ${eventType === 'especial' ? 'selected' : ''}>Especial</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="eventRewards">Recompensas</label>
                    <textarea id="eventRewards" rows="3" placeholder="Lista las recompensas del evento...">${eventRewards}</textarea>
                </div>
                <div class="form-group">
                    <label for="eventStatus">Estado</label>
                    <select id="eventStatus">
                        <option value="active" ${eventStatus === 'active' ? 'selected' : ''}>Activo</option>
                        <option value="scheduled" ${eventStatus === 'scheduled' ? 'selected' : ''}>Programado</option>
                        <option value="completed" ${eventStatus === 'completed' ? 'selected' : ''}>Finalizado</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="eventPriority">Prioridad</label>
                    <select id="eventPriority">
                        <option value="0" ${eventPriority === 0 ? 'selected' : ''}>Normal</option>
                        <option value="1" ${eventPriority === 1 ? 'selected' : ''}>Alta</option>
                        <option value="2" ${eventPriority === 2 ? 'selected' : ''}>Muy Alta</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="eventFeatured" ${eventFeatured ? 'checked' : ''}> Destacar evento
                    </label>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">${editId ? 'Actualizar Evento' : 'Guardar Evento'}</button>
                    <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
                </div>
            </form>
        `;
    } else if (type === 'streamer') {
        title = 'Gestión de Streamers';
        content = `
            <form class="streamers-form" id="streamersForm">
                <div class="form-group">
                    <label for="streamerTitle">Nombre del Streamer</label>
                    <input type="text" id="streamerTitle" placeholder="Ej: Orihimee21" required>
                </div>
                <div class="form-group">
                    <label for="streamerPlatform">Plataforma</label>
                    <select id="streamerPlatform" required>
                        <option value="kick">Kick</option>
                        <option value="twitch">Twitch</option>
                        <option value="youtube">YouTube</option>
                        <option value="facebook">Facebook Gaming</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="streamerUrl">URL de Transmisión</label>
                    <input type="url" id="streamerUrl" placeholder="https://player.kick.com/orihimee21" required>
                    <div id="urlPreview" class="url-preview" style="display: none;">
                        <strong>URL Completa:</strong> <span id="previewUrl"></span>
                    </div>
                    <p class="form-help">Ingresa la URL base del streamer. Se agregará automáticamente los parámetros necesarios al final.</p>
                </div>
                <div class="form-group">
                    <label for="streamerStatus">Estado</label>
                    <select id="streamerStatus">
                        <option value="active">Activo</option>
                        <option value="inactive">Inactivo</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="streamerFeatured"> Destacar Streamer
                    </label>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">Guardar Streamer</button>
                    <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
                </div>
            </form>
        `;
    } else if (type === 'download') {
        title = editId ? 'Editar Descarga' : 'Agregar Descarga';
        
        // Pre-fill form data if editing
        const downloadTitle = editData ? (editData.title || '').replace(/"/g, '&quot;') : '';
        const downloadDescription = editData ? (editData.description || '').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';
        const downloadUrl = editData ? (editData.url || '').replace(/"/g, '&quot;') : '';
        const downloadSize = editData ? (editData.size || '').replace(/"/g, '&quot;') : '';
        const downloadStatus = editData ? editData.status : 'active';
        const downloadOrder = editData ? editData.order : 1;
        
        content = `
            <form class="downloads-form" id="downloadsForm">
                <div class="form-group">
                    <label for="downloadTitle">Título de la Descarga</label>
                    <input type="text" id="downloadTitle" placeholder="Ej: Cliente del Juego (opción 1)" value="${downloadTitle}" required>
                </div>
                <div class="form-group">
                    <label for="downloadDescription">Descripción</label>
                    <textarea id="downloadDescription" rows="3" placeholder="Describe qué contiene esta descarga..." required>${downloadDescription}</textarea>
                </div>
                <div class="form-group">
                    <label for="downloadUrl">URL de Descarga</label>
                    <input type="url" id="downloadUrl" placeholder="https://drive.google.com/file/..." value="${downloadUrl}" required>
                </div>
                <div class="form-group">
                    <label for="downloadSize">Tamaño del Archivo</label>
                    <input type="text" id="downloadSize" placeholder="Ej: 6.29 GB, 45 MB" value="${downloadSize}" required>
                </div>
                <div class="form-group">
                    <label for="downloadStatus">Estado</label>
                    <select id="downloadStatus">
                        <option value="active" ${downloadStatus === 'active' ? 'selected' : ''}>Activo</option>
                        <option value="inactive" ${downloadStatus === 'inactive' ? 'selected' : ''}>Inactivo</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="downloadOrder">Orden de Visualización</label>
                    <input type="number" id="downloadOrder" min="1" max="10" value="${downloadOrder}">
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">${editId ? 'Actualizar Descarga' : 'Guardar Descarga'}</button>
                    <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
                </div>
            </form>
        `;
    } else if (type === 'info-card') {
        title = editId ? 'Editar Tarjeta de Información' : 'Agregar Tarjeta de Información';
        
        // Pre-fill form data if editing
        const titleValue = editData ? editData.title : '';
        const iconValue = editData ? editData.icon : '';
        const itemsValue = editData ? editData.items.join('\n') : '';
        const statusValue = editData ? editData.status : 'active';
        const orderValue = editData ? editData.display_order : 1;
        
        content = `
            <form class="info-cards-form" id="infoCardsForm">
                <div class="form-group">
                    <label for="infoCardTitle">Título de la Tarjeta</label>
                    <input type="text" id="infoCardTitle" placeholder="Ej: Configuración del Servidor" value="${titleValue}" required>
                </div>
                <div class="form-group">
                    <label for="infoCardIcon">Icono (Font Awesome)</label>
                    <input type="text" id="infoCardIcon" placeholder="Ej: fas fa-server" value="${iconValue}" required>
                </div>
                <div class="form-group">
                    <label for="infoCardItems">Elementos de la Lista (uno por línea)</label>
                    <textarea id="infoCardItems" rows="6" placeholder="Ej:&#10;Crónica: Interludio&#10;EXP / SP / Adena: x10&#10;Drop: x5" required>${itemsValue}</textarea>
                </div>
                <div class="form-group">
                    <label for="infoCardStatus">Estado</label>
                    <select id="infoCardStatus">
                        <option value="active" ${statusValue === 'active' ? 'selected' : ''}>Activo</option>
                        <option value="inactive" ${statusValue === 'inactive' ? 'selected' : ''}>Inactivo</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="infoCardOrder">Orden de Visualización</label>
                    <input type="number" id="infoCardOrder" min="1" max="20" value="${orderValue}">
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">${editId ? 'Actualizar Tarjeta' : 'Guardar Tarjeta'}</button>
                    <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
                </div>
            </form>
        `;
    } else {
        content = `
            <form class="content-form">
                <div class="form-group">
                    <label for="editTitle">Título</label>
                    <input type="text" id="editTitle" value="Contenido actual">
                </div>
                <div class="form-group">
                    <label for="editDescription">Descripción</label>
                    <textarea id="editDescription" rows="4">Descripción actual del contenido</textarea>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">Actualizar</button>
                    <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
                </div>
            </form>
        `;
    }
    
    console.log('Opening modal with title:', title);
    window.adminDashboard.openModal(title, content);
    
    // Add event listener for events form
    if (type === 'events') {
        // Set current edit ID for form submission
        window.currentEditId = editId;
        
        setTimeout(() => {
            const form = document.getElementById('eventsForm');
            if (form) {
                // Remove any existing event listeners to avoid duplicates
                const newForm = form.cloneNode(true);
                form.parentNode.replaceChild(newForm, form);
                
                // Add the event listener to the new form
                document.getElementById('eventsForm').addEventListener('submit', handleEventSubmit);
            }
        }, 100);
    }
    
    // Add event listener for streamers form
    if (type === 'streamer') {
        setTimeout(() => {
            const form = document.getElementById('streamersForm');
            if (form) {
                form.addEventListener('submit', handleStreamerSubmit);
            }
        }, 100);
    }
    
    // Add event listener for info cards form
    if (type === 'info-card') {
        // Set current edit ID for form submission
        window.currentEditId = editId;
        
        setTimeout(() => {
            const form = document.getElementById('infoCardsForm');
            if (form) {
                // Remove any existing event listeners to avoid duplicates
                const newForm = form.cloneNode(true);
                form.parentNode.replaceChild(newForm, form);
                
                // Add the event listener to the new form
                document.getElementById('infoCardsForm').addEventListener('submit', handleInfoCardSubmit);
            }
        }, 100);
    }
    
    // Add event listener for downloads form
    if (type === 'download') {
        // Set current edit ID for form submission
        window.currentEditId = editId;
        
        setTimeout(() => {
            const form = document.getElementById('downloadsForm');
            if (form) {
                // Remove any existing event listeners to avoid duplicates
                const newForm = form.cloneNode(true);
                form.parentNode.replaceChild(newForm, form);
                
                // Add the event listener to the new form
                document.getElementById('downloadsForm').addEventListener('submit', handleDownloadSubmit);
            }
        }, 100);
    }
}

// Handle event form submission - Make globally available
window.handleEventSubmit = async function(e) {
    e.preventDefault();
    
    const formData = {
        content_type: 'event',
        title: document.getElementById('eventTitle').value,
        description: document.getElementById('eventDescription').value,
        content: document.getElementById('eventRewards').value,
        event_date: document.getElementById('eventDate').value,
        event_type: document.getElementById('eventType').value,
        status: document.getElementById('eventStatus').value,
        priority: parseInt(document.getElementById('eventPriority').value),
        is_featured: document.getElementById('eventFeatured').checked
    };
    
    try {
        // Show loading
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Guardando...';
        submitBtn.disabled = true;
        
        console.log('Attempting to save to Supabase...');
        console.log('Form data:', formData);
        console.log('Edit mode:', window.currentEditId !== undefined && window.currentEditId !== null);
        
        // Check if we're editing an existing event
        const isEditing = window.currentEditId;
        let result;
        
        if (isEditing) {
            // Update existing event
            console.log('Updating event with ID:', isEditing);
            result = await supabase
                .from('dynamic_content')
                .update(formData)
                .eq('id', isEditing)
                .select();
        } else {
            // Get current user session for new events
            const { data: { session } } = await supabase.auth.getSession();
            console.log('Current session:', session);
            
            if (!session) {
                throw new Error('No hay sesión activa. Por favor, inicia sesión nuevamente.');
            }
            
            // Add created_by field for new events
            formData.created_by = session.user.id;
            
            // Insert new event
            console.log('Creating new event');
            result = await supabase
                .from('dynamic_content')
                .insert([formData])
                .select();
        }
            
        console.log('Supabase response:', result);
            
        if (result.error) {
            console.error('Supabase error details:', result.error);
            throw result.error;
        }
        
        // Show success message
        alert(`Evento ${isEditing ? 'actualizado' : 'guardado'} exitosamente!`);
        
        // Clear edit ID
        window.currentEditId = null;
        
        // Reload events list
        const dashboard = window.adminDashboard;
        if (dashboard) {
            await dashboard.loadEventsList();
        }
        
        // Close modal
        closeModal();
        
    } catch (error) {
        console.error('Error saving event:', error);
        let errorMessage = 'Error al guardar el evento: ';
        
        if (error.message) {
            errorMessage += error.message;
        } else if (error.details) {
            errorMessage += error.details;
        } else {
            errorMessage += 'Error desconocido. Verifica tu conexión a internet.';
        }
        
        alert(errorMessage);
    } finally {
        // Reset button
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Guardar Evento';
        submitBtn.disabled = false;
    }
}

function addStreamer() {
    const content = `
        <form class="streamer-form">
            <div class="form-group">
                <label for="streamerName">Nombre del Streamer</label>
                <input type="text" id="streamerName" required>
            </div>
            <div class="form-group">
                <label for="streamerPlatform">Plataforma</label>
                <select id="streamerPlatform" required>
                    <option value="">Seleccionar plataforma</option>
                    <option value="Twitch">Twitch</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Facebook">Facebook</option>
                </select>
            </div>
            <div class="form-group">
                <label for="streamerUrl">URL</label>
                <input type="url" id="streamerUrl" required>
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">Agregar</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    window.adminDashboard.openModal('Agregar Streamer', content);
}

function editStreamer(name) {
    const content = `
        <form class="streamer-form">
            <div class="form-group">
                <label for="editStreamerName">Nombre del Streamer</label>
                <input type="text" id="editStreamerName" value="${name}">
            </div>
            <div class="form-group">
                <label for="editStreamerPlatform">Plataforma</label>
                <select id="editStreamerPlatform">
                    <option value="Twitch">Twitch</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Facebook">Facebook</option>
                </select>
            </div>
            <div class="form-group">
                <label for="editStreamerUrl">URL</label>
                <input type="url" id="editStreamerUrl" value="https://example.com">
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">Actualizar</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    window.adminDashboard.openModal('Editar Streamer', content);
}

function deleteStreamer(name) {
    if (confirm(`¿Estás seguro de que quieres eliminar a ${name}?`)) {
        // Implement delete logic
        console.log(`Deleting streamer: ${name}`);
        // Reload streamers table
        window.adminDashboard.loadStreamers();
    }
}

function addDownload() {
    const content = `
        <form class="download-form">
            <div class="form-group">
                <label for="downloadTitle">Título</label>
                <input type="text" id="downloadTitle" required>
            </div>
            <div class="form-group">
                <label for="downloadDescription">Descripción</label>
                <textarea id="downloadDescription" rows="3" required></textarea>
            </div>
            <div class="form-group">
                <label for="downloadFile">Archivo</label>
                <input type="file" id="downloadFile" required>
            </div>
            <div class="form-group">
                <label for="downloadSize">Tamaño</label>
                <input type="text" id="downloadSize" placeholder="ej: 2.1 GB">
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">Agregar</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    window.adminDashboard.openModal('Agregar Descarga', content);
}

function editDownload(id) {
    const content = `
        <form class="download-form">
            <div class="form-group">
                <label for="editDownloadTitle">Título</label>
                <input type="text" id="editDownloadTitle" value="Cliente del Juego">
            </div>
            <div class="form-group">
                <label for="editDownloadDescription">Descripción</label>
                <textarea id="editDownloadDescription" rows="3">Descarga el cliente completo</textarea>
            </div>
            <div class="form-group">
                <label for="editDownloadFile">Archivo</label>
                <input type="file" id="editDownloadFile">
            </div>
            <div class="form-group">
                <label for="editDownloadSize">Tamaño</label>
                <input type="text" id="editDownloadSize" value="2.1 GB">
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">Actualizar</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    window.adminDashboard.openModal('Editar Descarga', content);
}

function deleteDownload(id) {
    if (confirm('¿Estás seguro de que quieres eliminar esta descarga?')) {
        console.log(`Deleting download: ${id}`);
    }
}

function editDonationTables() {
    const content = `
        <div class="donation-tables-editor">
            <h4>Editar Tablas de Conversión</h4>
            <div class="table-editor">
                <h5>Pesos Argentinos</h5>
                <table class="editable-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Pesos</th>
                            <th>Donate Coin</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>1</td>
                            <td><input type="number" value="15000"></td>
                            <td><input type="number" value="1000"></td>
                            <td><button class="btn-delete">Eliminar</button></td>
                        </tr>
                    </tbody>
                </table>
                <button class="btn-primary">Agregar Fila</button>
            </div>
            <div class="form-actions">
                <button type="button" class="btn-primary">Guardar Cambios</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </div>
    `;
    
    window.adminDashboard.openModal('Editar Tablas de Donación', content);
}

// Make closeModal globally available
window.closeModal = function() {
    const dashboard = window.adminDashboard;
    if (dashboard) {
        dashboard.closeModal();
    }
}

// Make editEvent globally available
window.editEvent = async function(eventId) {
    console.log('Edit event:', eventId);
    
    try {
        // Load the event data from Supabase
        const { data: event, error } = await supabase
            .from('dynamic_content')
            .select('*')
            .eq('id', eventId)
            .single();
        
        if (error) {
            console.error('Error loading event:', error);
            alert('Error al cargar el evento: ' + error.message);
            return;
        }
        
        console.log('Loaded event data:', event);
        
        // Open the modal with pre-filled data
        window.editContent('events', eventId, event);
    } catch (error) {
        console.error('Error in editEvent:', error);
        alert('Error al cargar el evento: ' + error.message);
    }
}

// Make deleteEvent globally available
window.deleteEvent = async function(eventId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este evento?')) {
        return;
    }

    try {
        const { error } = await supabase
            .from('dynamic_content')
            .delete()
            .eq('id', eventId);

        if (error) {
            throw error;
        }

        alert('Evento eliminado exitosamente');
        
        // Reload events list
        const dashboard = window.adminDashboard;
        if (dashboard) {
            dashboard.loadEventsList();
        }
        
    } catch (error) {
        console.error('Error deleting event:', error);
        alert('Error al eliminar el evento: ' + error.message);
    }
}

// Downloads Management Functions
async function loadDownloadsList() {
    const downloadsList = document.getElementById('downloadsList');
    if (!downloadsList) return;

    try {
        downloadsList.innerHTML = `
            <div class="loading-downloads">
                <i class="fas fa-spinner fa-spin"></i>
                Cargando descargas...
            </div>
        `;

        let downloads = [];

        // Try to load from Supabase first
        try {
            const { data: supabaseDownloads, error } = await supabase
                .from('downloads')
                .select('*')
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
                console.log('Loaded downloads from Supabase:', downloads.length);
            }
        } catch (error) {
            console.log('Error loading from Supabase (may not be configured):', error);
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
            console.log('Using static downloads data');
        }

        if (downloads.length === 0) {
            downloadsList.innerHTML = `
                <div class="no-downloads">
                    <i class="fas fa-download"></i>
                    No hay descargas disponibles
                </div>
            `;
            return;
        }

        // Apply cached edits from localStorage
        try {
            const cachedDownloads = JSON.parse(localStorage.getItem('cached_downloads') || '{}');
            if (Object.keys(cachedDownloads).length > 0) {
                downloads = downloads.map(download => {
                    const cached = cachedDownloads[String(download.id)];
                    if (cached) {
                        console.log('Applying cached changes to download:', download.id);
                        return { ...download, ...cached };
                    }
                    return download;
                });
            }
        } catch (error) {
            console.error('Error applying cache:', error);
        }

        downloadsList.innerHTML = downloads.map(download => 
            createDownloadItem(download)
        ).join('');

    } catch (error) {
        console.error('Error loading downloads:', error);
        downloadsList.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                Error al cargar las descargas
            </div>
        `;
    }
}

function createDownloadItem(download) {
    // Escape the ID properly for onclick handler
    const downloadId = typeof download.id === 'string' ? `'${download.id.replace(/'/g, "\\'")}'` : download.id;
    return `
        <div class="download-item" data-download-id="${download.id}">
            <h3>${download.title}</h3>
            <p>${download.description}</p>
            <div class="download-url">${download.url}</div>
            <div class="download-size">Tamaño: ${download.size}</div>
            <div class="download-status ${download.status}">${download.status === 'active' ? 'Activo' : 'Inactivo'}</div>
            <div class="download-actions">
                <button class="btn-edit" onclick="editDownload(${downloadId})">
                    <i class="fas fa-edit"></i>
                    Editar
                </button>
                <button class="btn-delete" onclick="deleteDownload(${downloadId})">
                    <i class="fas fa-trash"></i>
                    Eliminar
                </button>
            </div>
        </div>
    `;
}

// Helper function to get download data (from static or Supabase)
async function getDownloadData(downloadId) {
    let downloadData = null;

    try {
        // First try to get from Supabase
        const { data: download, error } = await supabase
            .from('downloads')
            .select('*')
            .eq('id', downloadId)
            .single();

        if (!error && download) {
            // Map Supabase fields to our format
            downloadData = {
                id: download.id,
                title: download.title,
                description: download.description || '',
                url: download.file_url || '',
                size: download.file_size || '',
                status: download.is_active ? 'active' : 'inactive',
                order: download.sort_order || 1
            };
        }
    } catch (error) {
        console.log('Not found in Supabase, trying static data...');
    }

    // Fallback to static data if Supabase doesn't have it
    if (!downloadData) {
        const staticDownloads = [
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

        // Try to match by ID (support both string UUIDs and numeric IDs)
        const matched = staticDownloads.find(d => {
            if (typeof downloadId === 'string' && typeof d.id === 'string') {
                return d.id === downloadId;
            }
            return d.id === parseInt(downloadId) || d.id === downloadId || String(d.id) === String(downloadId);
        });

        downloadData = matched || null;
    }

    // Apply cached edits from localStorage if available
    if (downloadData) {
        try {
            const cachedDownloads = JSON.parse(localStorage.getItem('cached_downloads') || '{}');
            const cached = cachedDownloads[String(downloadData.id)];
            if (cached) {
                console.log('Applying cached changes to download data:', downloadData.id);
                downloadData = { ...downloadData, ...cached };
            }
        } catch (error) {
            console.error('Error applying cache to download data:', error);
        }
    }

    return downloadData;
}

// Global functions for downloads management
window.addDownload = function() {
    window.editContent('download');
};

window.editDownload = async function(downloadId) {
    try {
        // Load the download data
        const downloadData = await getDownloadData(downloadId);
        
        if (!downloadData) {
            alert('Error: No se encontró la descarga con ID ' + downloadId);
            return;
        }

        console.log('Editing download with data:', downloadData);
        
        // Open the modal with pre-filled data
        window.editContent('download', downloadId, downloadData);
    } catch (error) {
        console.error('Error loading download:', error);
        alert('Error al cargar la descarga: ' + error.message);
    }
};

// Information Cards Management Functions
AdminDashboard.prototype.loadInfoCardsList = async function() {
    const infoCardsList = document.getElementById('infoCardsList');
    if (!infoCardsList) return;

    try {
        infoCardsList.innerHTML = `
            <div class="loading-info-cards">
                <i class="fas fa-spinner fa-spin"></i>
                Cargando tarjetas de información...
            </div>
        `;

        // Load info cards from Supabase
        console.log('Loading info cards from Supabase...');
        const { data: infoCards, error } = await supabase
            .from('info_cards')
            .select('*')
            .order('display_order', { ascending: true });

        console.log('Supabase response:', { data: infoCards, error });

        if (error) {
            console.error('Error loading info cards:', error);
            infoCardsList.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    Error al cargar las tarjetas de información: ${error.message}
                </div>
            `;
            return;
        }

        if (!infoCards || infoCards.length === 0) {
            infoCardsList.innerHTML = `
                <div class="no-content">
                    <i class="fas fa-info-circle"></i>
                    No hay tarjetas de información creadas
                </div>
            `;
            return;
        }

        infoCardsList.innerHTML = infoCards.map(card => 
            createInfoCardItem(card)
        ).join('');

    } catch (error) {
        console.error('Error loading info cards:', error);
        infoCardsList.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                Error al cargar las tarjetas de información
            </div>
        `;
    }
}

function createInfoCardItem(card) {
    return `
        <div class="info-card-item" data-info-card-id="${card.id}">
            <h3>
                <i class="${card.icon} card-icon"></i>
                ${card.title}
            </h3>
            <div class="card-order">Orden: ${card.display_order}</div>
            <div class="card-status ${card.status}">${card.status === 'active' ? 'Activo' : 'Inactivo'}</div>
            <ul class="card-items">
                ${card.items.map(item => `<li>${item}</li>`).join('')}
            </ul>
            <div class="info-card-actions">
                <button class="btn-edit" onclick="editInfoCard('${card.id}')">
                    <i class="fas fa-edit"></i>
                    Editar
                </button>
                <button class="btn-delete" onclick="deleteInfoCard('${card.id}')">
                    <i class="fas fa-trash"></i>
                    Eliminar
                </button>
            </div>
        </div>
    `;
}

// Global functions for info cards management
window.addInfoCard = function() {
    window.editContent('info-card');
};

// Test function to reload info cards in main website
window.testReloadInfoCards = function() {
    console.log('🧪 Testing reload of info cards in main website...');
    
    // Check if we're in the admin dashboard
    if (window.location.pathname.includes('admin-dashboard')) {
        // Reload the admin info cards list first
        if (window.adminDashboard && window.adminDashboard.loadInfoCardsList) {
            console.log('🔄 Reloading info cards list in admin dashboard...');
            window.adminDashboard.loadInfoCardsList();
        }
        
        // We're in admin dashboard, open main website
        const mainWebsiteUrl = window.location.origin + '/index.html';
        
        // Check if there's already a window open
        if (window.mainSiteWindow && !window.mainSiteWindow.closed) {
            // Reload the existing window
            console.log('🔄 Reloading existing main website window...');
            window.mainSiteWindow.location.reload();
        } else {
            // Open new window
            const newWindow = window.open(mainWebsiteUrl, 'main-site');
            if (newWindow) {
                window.mainSiteWindow = newWindow;
                console.log('✅ Main website opened in window');
            }
        }
        
        alert('✅ Cambios actualizados!\n\nLos cambios que hiciste en el panel de admin están guardados en la base de datos.\n\nSi tienes el index abierto, se ha recargado automáticamente.\n\nSi no ves los cambios, verifica que:\n1. Los datos se guardaron correctamente\n2. Las tarjetas tienen status = "active"\n3. Abre la consola del navegador (F12) para ver los logs');
    } else {
        // We're in the main website, try to reload
        if (typeof window.reloadInfoCards === 'function') {
            window.reloadInfoCards();
            alert('✅ Recarga de tarjetas iniciada.\n\nRevisa la consola del navegador para ver los logs detallados.');
        } else {
            alert('❌ Función reloadInfoCards no encontrada.\n\nRecarga la página manualmente para ver los cambios.');
        }
    }
};

// Manual reload function for testing
window.manualReloadInfoCards = function() {
    console.log('🔧 Manual reload triggered');
    console.log('Checking available functions...');
    console.log('- window.loadInfoCards:', typeof window.loadInfoCards);
    console.log('- window.reloadInfoCards:', typeof window.reloadInfoCards);
    console.log('- window.resetInfoCards:', typeof window.resetInfoCards);
    
    alert('Revisa la consola (F12) para ver los logs.\n\nIntenta recargar el index manualmente.');
};

window.editInfoCard = async function(cardId) {
    try {
        // Load the card data from Supabase
        const { data: card, error } = await supabase
            .from('info_cards')
            .select('*')
            .eq('id', cardId)
            .single();

        if (error) {
            console.error('Error loading card:', error);
            alert('Error al cargar la tarjeta: ' + error.message);
            return;
        }

        // Open the modal with pre-filled data
        window.editContent('info-card', cardId, card);
    } catch (error) {
        console.error('Error in editInfoCard:', error);
        alert('Error al cargar la tarjeta: ' + error.message);
    }
};

window.deleteInfoCard = async function(cardId) {
    if (confirm('¿Estás seguro de que quieres eliminar esta tarjeta de información?')) {
        try {
            console.log('Deleting info card:', cardId);
            
            const { error } = await supabase
                .from('info_cards')
                .delete()
                .eq('id', cardId);
            
            if (error) {
                console.error('Error deleting info card:', error);
                alert('Error al eliminar la tarjeta de información: ' + error.message);
                return;
            }
            
            console.log('Info card deleted successfully');
            alert('Tarjeta de información eliminada exitosamente!');
            
            // Reload info cards list in admin
            const dashboard = window.adminDashboard;
            if (dashboard) {
                dashboard.loadInfoCardsList();
            }
            
            // Reload info cards in main website
            if (typeof window.reloadInfoCards === 'function') {
                console.log('🔄 Reloading info cards in main website after deletion...');
                window.reloadInfoCards();
            } else {
                console.log('⚠️ reloadInfoCards function not found');
            }
        } catch (error) {
            console.error('Error deleting info card:', error);
            alert('Error al eliminar la tarjeta de información: ' + error.message);
        }
    }
};

// Handle info card form submission - Make globally available
window.handleInfoCardSubmit = async function(e) {
    e.preventDefault();
    
    const submitButton = e.submitter;
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Guardando...';
    submitButton.disabled = true;
    
    try {
        const formData = {
            title: document.getElementById('infoCardTitle').value,
            icon: document.getElementById('infoCardIcon').value,
            items: document.getElementById('infoCardItems').value.split('\n').filter(item => item.trim()),
            status: document.getElementById('infoCardStatus').value,
            display_order: parseInt(document.getElementById('infoCardOrder').value)
        };

        console.log('Saving info card:', formData);

        // Check if we're editing an existing card
        const isEditing = window.currentEditId;
        
        let result;
        if (isEditing) {
            // Update existing card
            result = await supabase
                .from('info_cards')
                .update(formData)
                .eq('id', isEditing)
                .select();
        } else {
            // Insert new card
            result = await supabase
                .from('info_cards')
                .insert([formData])
                .select();
        }

        if (result.error) {
            console.error('Error saving info card:', result.error);
            alert('Error al guardar la tarjeta de información: ' + result.error.message);
            return;
        }

        console.log('Info card saved successfully:', result.data);
        alert(`Tarjeta de información ${isEditing ? 'actualizada' : 'guardada'} exitosamente!`);
        
        // Clear edit ID
        window.currentEditId = null;
        
        // Reload info cards list in admin
        const dashboard = window.adminDashboard;
        if (dashboard) {
            await dashboard.loadInfoCardsList();
        }
        
        // Reload info cards in main website (if open)
        // Note: reloadInfoCards is only available in the index.html page, not in admin-dashboard
        setTimeout(() => {
            if (typeof window.reloadInfoCards === 'function') {
                console.log('🔄 Reloading info cards in main website...');
                window.reloadInfoCards();
            } else {
                console.log('ℹ️ Info: reloadInfoCards not available in admin context (this is normal)');
                console.log('💡 Tip: Use the "Recargar Index" button to see changes in real-time');
                console.log('💡 Or manually reload the index page (F5) to see updated content');
            }
            
            // Also try to directly call loadInfoCards with force
            if (typeof window.loadInfoCards === 'function') {
                console.log('🔄 Force reloading via loadInfoCards(true)...');
                window.loadInfoCards(true);
            } else {
                console.log('ℹ️ loadInfoCards not available in admin context (this is normal)');
            }
        }, 100);
        
        window.closeModal();
    } catch (error) {
        console.error('Error saving info card:', error);
        alert('Error al guardar la tarjeta de información: ' + error.message);
    } finally {
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    }
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing Admin Dashboard');
    window.adminDashboard = new AdminDashboard();
    
    // Exponer función de prueba globalmente
    window.testSectionSwitch = function(section) {
        console.log('Testing section switch to:', section);
        if (window.adminDashboard) {
            window.adminDashboard.switchSection(section);
        } else {
            console.error('AdminDashboard not initialized');
        }
    };
    
    // Exponer función para listar todas las secciones
    window.listAllSections = function() {
        console.log('=== ALL SECTIONS ===');
        const sections = ['dashboard', 'content', 'streamers', 'downloads', 'donations', 'settings'];
        sections.forEach(section => {
            const element = document.getElementById(`${section}-section`);
            console.log(`${section}: ${element ? 'EXISTS' : 'NOT FOUND'}`);
        });
    };
});

// Add CSS for status indicators
const statusStyle = document.createElement('style');
statusStyle.textContent = `
    .status {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 600;
        text-transform: uppercase;
    }
    
    .status.activo {
        background: rgba(0, 156, 0, 0.2);
        color: #009c00;
        border: 1px solid rgba(0, 156, 0, 0.3);
    }
    
    .status.inactivo {
        background: rgba(255, 107, 107, 0.2);
        color: #ff6b6b;
        border: 1px solid rgba(255, 107, 107, 0.3);
    }
    
    .form-actions {
        display: flex;
        gap: 15px;
        margin-top: 25px;
    }
    
    .btn-secondary {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: #ffffff;
        padding: 12px 25px;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .btn-secondary:hover {
        background: rgba(255, 255, 255, 0.2);
        border-color: rgba(255, 255, 255, 0.5);
    }
    
    .editable-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 15px;
    }
    
    .editable-table th,
    .editable-table td {
        padding: 10px;
        text-align: left;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .editable-table input {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 5px;
        padding: 5px 10px;
        color: #ffffff;
        width: 100%;
    }
`;
document.head.appendChild(statusStyle);

// Streamers Management Functions
AdminDashboard.prototype.loadStreamersList = async function() {
    const streamersList = document.getElementById('streamersList');
    if (!streamersList) return;

    try {
        // Show loading state
        streamersList.innerHTML = `
            <div class="loading-streamers">
                <i class="fas fa-spinner fa-spin"></i>
                Cargando streamers...
            </div>
        `;

        // Fetch streamers from Supabase
        const { data: streamers, error } = await supabase
            .from('dynamic_content')
            .select('*')
            .eq('content_type', 'streamer')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        if (streamers.length === 0) {
            streamersList.innerHTML = `
                <div class="no-streamers">
                    <i class="fas fa-video"></i>
                    No hay streamers configurados aún
                </div>
            `;
            return;
        }

        // Render streamers
        streamersList.innerHTML = streamers.map(streamer => this.createStreamerItem(streamer)).join('');
        
    } catch (error) {
        console.error('Error loading streamers:', error);
        streamersList.innerHTML = `
            <div class="no-streamers">
                <i class="fas fa-exclamation-triangle"></i>
                Error al cargar streamers
            </div>
        `;
    }
};

AdminDashboard.prototype.createStreamerItem = function(streamer) {
    const platformLabels = {
        'kick': 'Kick',
        'twitch': 'Twitch',
        'youtube': 'YouTube',
        'facebook': 'Facebook'
    };

    const statusLabels = {
        'active': 'Activo',
        'inactive': 'Inactivo',
        'offline': 'Desconectado'
    };

    return `
        <div class="streamer-item">
            <div class="streamer-header">
                <h4 class="streamer-name">${streamer.title || 'Sin nombre'}</h4>
                <span class="streamer-platform">${platformLabels[streamer.platform] || streamer.platform || 'N/A'}</span>
            </div>
            <div class="streamer-meta">
                <div class="streamer-meta-item">
                    <i class="fas fa-calendar"></i>
                    ${streamer.created_at ? new Date(streamer.created_at).toLocaleDateString('es-ES') : 'Sin fecha'}
                </div>
                <div class="streamer-meta-item">
                    <i class="fas fa-circle"></i>
                    ${statusLabels[streamer.status] || streamer.status || 'Activo'}
                </div>
            </div>
            <div class="streamer-url">
                <strong>URL:</strong> ${streamer.url || 'Sin URL'}
            </div>
            <div class="streamer-actions">
                <button class="btn-edit-streamer" onclick="editStreamer('${streamer.id}')">
                    <i class="fas fa-edit"></i>
                    Editar
                </button>
                <button class="btn-delete-streamer" onclick="deleteStreamer('${streamer.id}')">
                    <i class="fas fa-trash"></i>
                    Eliminar
                </button>
            </div>
        </div>
    `;
};

// Make streamer functions globally available
window.addStreamer = function() {
    console.log('Add streamer button clicked');
    window.editContent('streamer');
};

window.editStreamer = function(streamerId) {
    window.editContent('streamer', streamerId);
};

window.deleteStreamer = async function(streamerId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este streamer?')) {
        return;
    }

    try {
        const { error } = await supabase
            .from('dynamic_content')
            .delete()
            .eq('id', streamerId);

        if (error) {
            throw error;
        }

        alert('Streamer eliminado exitosamente');
        
        // Reload streamers list
        const dashboard = window.adminDashboard;
        if (dashboard) {
            dashboard.loadStreamersList();
        }
        
    } catch (error) {
        console.error('Error deleting streamer:', error);
        alert('Error al eliminar el streamer: ' + error.message);
    }
};

// Handle download form submission - Make globally available
window.handleDownloadSubmit = async function(e) {
    e.preventDefault();
    
    const submitButton = e.submitter;
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Guardando...';
    submitButton.disabled = true;
    
    try {
        const formData = {
            title: document.getElementById('downloadTitle').value,
            description: document.getElementById('downloadDescription').value,
            file_url: document.getElementById('downloadUrl').value,
            file_size: document.getElementById('downloadSize').value,
            is_active: document.getElementById('downloadStatus').value === 'active',
            sort_order: parseInt(document.getElementById('downloadOrder').value) || 0
        };

        console.log('Saving download:', formData);

        // Check if we're editing an existing download
        const isEditing = window.currentEditId;
        let result;

        if (isEditing) {
            // Try to update in Supabase first
            try {
                result = await supabase
                    .from('downloads')
                    .update(formData)
                    .eq('id', isEditing)
                    .select();
                
                if (result.error) {
                    throw result.error;
                }
                console.log('Download updated in Supabase:', result.data);
                // Clear cache since it's now saved in Supabase
                try {
                    const cachedDownloads = JSON.parse(localStorage.getItem('cached_downloads') || '{}');
                    delete cachedDownloads[String(isEditing)];
                    localStorage.setItem('cached_downloads', JSON.stringify(cachedDownloads));
                } catch (cacheError) {
                    console.error('Error clearing cache:', cacheError);
                }
            } catch (error) {
                console.log('Error updating in Supabase (may not exist yet):', error);
                // Save to localStorage as fallback
                try {
                    const cachedDownloads = JSON.parse(localStorage.getItem('cached_downloads') || '{}');
                    cachedDownloads[isEditing] = {
                        id: isEditing,
                        title: formData.title,
                        description: formData.description,
                        url: formData.file_url,
                        size: formData.file_size,
                        status: formData.is_active ? 'active' : 'inactive',
                        order: formData.sort_order
                    };
                    localStorage.setItem('cached_downloads', JSON.stringify(cachedDownloads));
                    console.log('Download changes saved to localStorage cache');
                } catch (cacheError) {
                    console.error('Error saving to cache:', cacheError);
                }
            }
        } else {
            // Try to insert in Supabase first
            try {
                // Get current user session for new downloads
                const { data: { session } } = await supabase.auth.getSession();
                
                if (session) {
                    formData.created_by = session.user.id;
                }
                
                result = await supabase
                    .from('downloads')
                    .insert([formData])
                    .select();
                
                if (result.error) {
                    throw result.error;
                }
                console.log('Download saved in Supabase:', result.data);
            } catch (error) {
                console.log('Error saving in Supabase (may not be configured yet):', error);
                // Continue with static data handling if Supabase insert fails
            }
        }

        // Show success message
        alert(`Descarga ${isEditing ? 'actualizada' : 'guardada'} exitosamente!`);
        
        // Clear edit ID
        window.currentEditId = null;
        
        window.closeModal();
        
        // Reload downloads list in admin
        if (typeof loadDownloadsList === 'function') {
            loadDownloadsList();
        }
        
        // Reload downloads in main website (if open)
        setTimeout(() => {
            if (typeof window.reloadDownloads === 'function') {
                console.log('🔄 Reloading downloads in main website...');
                window.reloadDownloads();
            } else {
                console.log('ℹ️ Info: reloadDownloads not available in admin context (this is normal)');
                console.log('💡 Tip: Reload the index page (F5) to see updated content');
            }
            
            // Also try to directly call loadDownloads with force
            if (typeof window.loadDownloads === 'function') {
                console.log('🔄 Force reloading via loadDownloads(true)...');
                window.loadDownloads(true);
            } else {
                console.log('ℹ️ loadDownloads not available in admin context (this is normal)');
            }
        }, 100);
    } catch (error) {
        console.error('Error saving download:', error);
        alert('Error al guardar la descarga: ' + error.message);
    } finally {
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    }
};

// Handle streamer form submission - Make globally available
window.handleStreamerSubmit = async function(e) {
    e.preventDefault();
    
    const submitButton = e.submitter;
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Guardando...';
    submitButton.disabled = true;
    
    try {
        // Get the base URL and automatically add parameters
        let baseUrl = document.getElementById('streamerUrl').value;
        const platform = document.getElementById('streamerPlatform').value;
        
        // Auto-complete URL with parameters based on platform
        if (platform === 'kick') {
            // For Kick, add ?muted=true&autoplay=true if not already present
            if (!baseUrl.includes('?')) {
                baseUrl += '?muted=true&autoplay=true';
            } else if (!baseUrl.includes('muted=true')) {
                baseUrl += '&muted=true&autoplay=true';
            }
        } else if (platform === 'twitch') {
            // For Twitch, add autoplay parameters if not already present
            if (!baseUrl.includes('?')) {
                baseUrl += '?muted=true&autoplay=true';
            } else if (!baseUrl.includes('autoplay=true')) {
                baseUrl += '&autoplay=true&muted=true';
            }
        } else if (platform === 'youtube') {
            // For YouTube, add autoplay parameters if not already present
            if (!baseUrl.includes('?')) {
                baseUrl += '?autoplay=1&mute=1';
            } else if (!baseUrl.includes('autoplay=1')) {
                baseUrl += '&autoplay=1&mute=1';
            }
        }
        
        const formData = {
            content_type: 'streamer',
            title: document.getElementById('streamerTitle').value,
            description: `Streamer en vivo en ${platform}`,
            url: baseUrl,
            platform: platform,
            status: document.getElementById('streamerStatus').value,
            is_featured: document.getElementById('streamerFeatured').checked
        };

        console.log('Saving streamer:', formData);

        const { data, error } = await supabase
            .from('dynamic_content')
            .insert([formData]);

        if (error) {
            console.error('Supabase error:', error);
            throw error;
        }

        console.log('Streamer saved successfully:', data);

        alert('Streamer agregado exitosamente!');
        window.closeModal();
        
        // Reload streamers list
        const dashboard = window.adminDashboard;
        if (dashboard) {
            dashboard.loadStreamersList();
        }
    } catch (error) {
        console.error('Error saving streamer:', error);
        alert('Error al guardar el streamer: ' + error.message);
    } finally {
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    }
};
