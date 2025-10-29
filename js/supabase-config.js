// Supabase Configuration
import { createClient } from 'https://cdn.skypack.dev/@supabase/supabase-js@2';

// Supabase configuration
const supabaseUrl = 'https://iwcyizqdfdoaajyoqnwy.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3Y3lpenFkZmRvYWFqeW9xbnd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzOTQ4MTMsImV4cCI6MjA3Njk3MDgxM30.1ReLIw44gBQ4cYNsgRiAMGaFRZOLjnNKCxRlCl-ZXuI';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey);

// Admin authentication functions
export class SupabaseAuth {
    constructor() {
        this.supabase = supabase;
    }

    // Login admin user
    async loginAdmin(email, password) {
        try {
            const { data, error } = await this.supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                throw error;
            }

            // Check if user has admin role
            const { data: profile, error: profileError } = await this.supabase
                .from('admin_profiles')
                .select('role')
                .eq('user_id', data.user.id)
                .single();

            if (profileError || !profile || (profile.role !== 'admin' && profile.role !== 'super_admin')) {
                await this.supabase.auth.signOut();
                throw new Error('Access denied. Admin privileges required.');
            }

            return {
                user: data.user,
                session: data.session,
                profile: profile
            };
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    // Check if user is logged in and has admin privileges
    async checkAdminSession() {
        try {
            const { data: { session } } = await this.supabase.auth.getSession();
            
            if (!session) {
                return false;
            }

            const { data: profile, error } = await this.supabase
                .from('admin_profiles')
                .select('role')
                .eq('user_id', session.user.id)
                .single();

            if (error || !profile || (profile.role !== 'admin' && profile.role !== 'super_admin')) {
                return false;
            }

            return {
                user: session.user,
                session: session,
                profile: profile
            };
        } catch (error) {
            console.error('Session check error:', error);
            return false;
        }
    }

    // Logout admin user
    async logoutAdmin() {
        try {
            const { error } = await this.supabase.auth.signOut();
            if (error) {
                throw error;
            }
            return true;
        } catch (error) {
            console.error('Logout error:', error);
            throw error;
        }
    }

    // Create admin user (for initial setup)
    async createAdminUser(email, password, adminData) {
        try {
            // Sign up new user
            const { data, error } = await this.supabase.auth.signUp({
                email: email,
                password: password
            });

            if (error) {
                throw error;
            }

            // Create admin profile
            const { data: profile, error: profileError } = await this.supabase
                .from('admin_profiles')
                .insert({
                    user_id: data.user.id,
                    email: email,
                    full_name: adminData.full_name,
                    role: 'admin',
                    created_at: new Date().toISOString()
                });

            if (profileError) {
                throw profileError;
            }

            return {
                user: data.user,
                profile: profile
            };
        } catch (error) {
            console.error('Create admin error:', error);
            throw error;
        }
    }
}

// Initialize auth instance
export const auth = new SupabaseAuth();
