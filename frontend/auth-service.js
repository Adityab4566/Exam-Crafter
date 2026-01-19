// Authentication Service with Backend Integration
// This module handles all authentication operations with secure backend API

class AuthService {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('authToken');
        this.user = this.getStoredUser();
        this.init();
    }

    init() {
        // Check if user is still valid on page load
        if (this.token && this.user) {
            this.validateToken();
        }
        
        // Update UI immediately
        this.updateAuthUI();
        
        console.log('AuthService initialized');
    }

    getStoredUser() {
        try {
            const userData = localStorage.getItem('userData');
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error parsing stored user data:', error);
            localStorage.removeItem('userData');
            return null;
        }
    }

    async validateToken() {
        try {
            const response = await fetch(`${this.baseURL}/auth/profile`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                this.logout();
                return false;
            }

            const data = await response.json();
            this.user = data.user;
            this.saveUserData(data.user);
            return true;
        } catch (error) {
            console.error('Token validation error:', error);
            this.logout();
            return false;
        }
    }

    async register(userData) {
        try {
            const response = await fetch(`${this.baseURL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed');
            }

            // Save authentication data
            this.token = data.token;
            this.user = data.user;
            this.saveAuthData(data.token, data.user);

            return {
                success: true,
                message: data.message,
                user: data.user
            };
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async login(credentials) {
        try {
            const response = await fetch(`${this.baseURL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credentials)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }

            // Save authentication data
            this.token = data.token;
            this.user = data.user;
            this.saveAuthData(data.token, data.user);

            return {
                success: true,
                message: data.message,
                user: data.user
            };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        
        // Redirect to home page if not already there
        if (window.location.pathname !== '/index.html' && window.location.pathname !== '/') {
            window.location.href = 'index.html';
        }
        
        // Update UI
        this.updateAuthUI();
    }

    saveAuthData(token, user) {
        localStorage.setItem('authToken', token);
        this.saveUserData(user);
    }

    saveUserData(user) {
        localStorage.setItem('userData', JSON.stringify(user));
    }

    isAuthenticated() {
        return !!(this.token && this.user);
    }

    getUser() {
        return this.user;
    }

    getToken() {
        return this.token;
    }

    updateAuthUI() {
        const authBtn = document.getElementById('auth-btn');
        if (!authBtn) return;

        if (this.isAuthenticated()) {
            authBtn.innerHTML = `
                <i class=\"fas fa-user-circle\"></i>
                <span>Welcome, ${this.user.name}</span>
                <div class=\"user-dropdown\">
                    <button onclick=\"window.AuthService.logout()\" class=\"logout-btn\">
                        <i class=\"fas fa-sign-out-alt\"></i> Logout
                    </button>
                </div>
            `;
            authBtn.classList.add('authenticated');
        } else {
            authBtn.innerHTML = `
                <i class=\"fas fa-user\"></i>
                Login / Signup
            `;
            authBtn.classList.remove('authenticated');
        }
    }

    // API helper method with authentication
    async apiCall(endpoint, options = {}) {
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { 'Authorization': `Bearer ${this.token}` })
            }
        };

        const config = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        };

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, config);
            
            if (response.status === 401) {
                this.logout();
                throw new Error('Authentication required');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error('API call error:', error);
            throw error;
        }
    }

    // Question paper management
    async saveQuestionPaper(paperData) {
        try {
            const response = await this.apiCall('/papers', {
                method: 'POST',
                body: JSON.stringify(paperData)
            });
            return { success: true, paper: response.paper };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async getQuestionPapers() {
        try {
            const response = await this.apiCall('/papers');
            return { success: true, papers: response.papers };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async deleteQuestionPaper(paperId) {
        try {
            await this.apiCall(`/papers/${paperId}`, { method: 'DELETE' });
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async updateDownloadCount(paperId) {
        try {
            const response = await this.apiCall(`/papers/${paperId}/download`, {
                method: 'PATCH'
            });
            return { success: true, downloadCount: response.downloadCount };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

// Create global instance
window.AuthService = new AuthService();

// Initialize auth UI when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.AuthService.updateAuthUI();
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthService;
}