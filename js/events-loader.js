// Events Loader - Carga eventos dinámicos desde Supabase
import { supabase } from './supabase-config.js';

class EventsLoader {
    constructor() {
        this.eventsGrid = document.getElementById('eventsGrid');
        this.init();
    }

    async init() {
        if (this.eventsGrid) {
            await this.loadEvents();
        }
    }

    async loadEvents() {
        try {
            // Mostrar estado de carga
            this.showLoading();

            // Obtener eventos desde Supabase
            const { data: events, error } = await supabase
                .from('dynamic_content')
                .select('*')
                .eq('content_type', 'event')
                .in('status', ['active', 'scheduled'])
                .order('priority', { ascending: false })
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            // Renderizar eventos
            this.renderEvents(events || []);

        } catch (error) {
            console.error('Error loading events:', error);
            this.showError('Error al cargar los eventos');
        }
    }

    showLoading() {
        this.eventsGrid.innerHTML = `
            <div class="event-card loading">
                <div class="event-icon">
                    <i class="fas fa-spinner fa-spin"></i>
                </div>
                <h3>Cargando eventos...</h3>
                <p>Por favor espera mientras cargamos los eventos del servidor.</p>
            </div>
        `;
    }

    showError(message) {
        this.eventsGrid.innerHTML = `
            <div class="event-card loading">
                <div class="event-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <h3>Error</h3>
                <p>${message}</p>
            </div>
        `;
    }

    renderEvents(events) {
        if (events.length === 0) {
            this.eventsGrid.innerHTML = `
                <div class="event-card loading">
                    <div class="event-icon">
                        <i class="fas fa-calendar-times"></i>
                    </div>
                    <h3>No hay eventos</h3>
                    <p>No hay eventos programados en este momento. ¡Vuelve pronto!</p>
                </div>
            `;
            return;
        }

        this.eventsGrid.innerHTML = events.map(event => this.createEventCard(event)).join('');
    }

    createEventCard(event) {
        const eventDate = event.event_date ? new Date(event.event_date).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }) : 'Fecha por confirmar';

        const eventIcon = this.getEventIcon(event.event_type);
        const featuredClass = event.is_featured ? 'featured' : '';

        return `
            <div class="event-card ${featuredClass}">
                ${event.image_url ? `
                    <div class="event-image">
                        <img src="${event.image_url}" alt="${event.title}" onerror="this.style.display='none'">
                    </div>
                ` : `
                    <div class="event-icon">
                        <i class="${eventIcon}"></i>
                    </div>
                `}
                <h3>${event.title}</h3>
                <p>${event.description || 'Sin descripción'}</p>
                
                <div class="event-meta">
                    <span class="event-type ${event.event_type}">${this.getEventTypeLabel(event.event_type)}</span>
                    <span class="event-status ${event.status}">${this.getStatusLabel(event.status)}</span>
                </div>
                
                <div class="event-date">
                    <i class="fas fa-clock"></i>
                    ${eventDate}
                </div>
                
                ${event.content ? `
                    <div class="event-rewards">
                        <h4>Recompensas</h4>
                        <p>${event.content}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    getEventIcon(eventType) {
        const icons = {
            'pvp': 'fas fa-sword',
            'pve': 'fas fa-dragon',
            'social': 'fas fa-users',
            'especial': 'fas fa-star'
        };
        return icons[eventType] || 'fas fa-calendar-alt';
    }

    getEventTypeLabel(eventType) {
        const labels = {
            'pvp': 'PvP',
            'pve': 'PvE',
            'social': 'Social',
            'especial': 'Especial'
        };
        return labels[eventType] || 'Evento';
    }

    getStatusLabel(status) {
        const labels = {
            'active': 'Activo',
            'scheduled': 'Programado',
            'completed': 'Finalizado'
        };
        return labels[status] || 'Desconocido';
    }

    // Método público para recargar eventos
    async refresh() {
        await this.loadEvents();
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new EventsLoader();
});

// Exportar para uso global si es necesario
window.EventsLoader = EventsLoader;
