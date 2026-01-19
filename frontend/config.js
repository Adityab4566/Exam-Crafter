// Environment Configuration Loader
// This module loads configuration from environment variables for the browser environment

class EnvironmentConfig {
    constructor() {
        this.config = {};
        this.loaded = true; // Configuration is immediately available from Vite environment
    }

    async loadConfig() {
        try {
            // Load configuration from Vite's built-in environment variable support
            // Environment variables must be prefixed with VITE_
            this.config = {
                'OPENROUTER_API_KEY': import.meta.env.VITE_OPENROUTER_API_KEY || '',
                'OPENROUTER_BASE_URL': import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
                'OPENROUTER_MODEL': import.meta.env.VITE_OPENROUTER_MODEL || 'anthropic/claude-3-sonnet-20240229',
                'DEBUG_MODE': import.meta.env.VITE_DEBUG_MODE || 'false'
            };

            console.log('Environment configuration loaded successfully from environment variables');
        } catch (error) {
            console.warn('Could not load configuration from environment, using defaults:', error);
            // Fallback configuration for demo purposes
            this.config = {
                'OPENROUTER_API_KEY': '',
                'OPENROUTER_BASE_URL': 'https://openrouter.ai/api/v1',
                'OPENROUTER_MODEL': 'anthropic/claude-3-sonnet-20240229',
                'DEBUG_MODE': 'false'
            };
        }
    }

    get(key, defaultValue = null) {
        if (!this.loaded) {
            console.warn('Environment config not loaded yet');
            return defaultValue;
        }
        return this.config[key] || defaultValue;
    }

    isDebugMode() {
        return this.get('DEBUG_MODE', 'false').toLowerCase() === 'true';
    }

    getApiKey() {
        return this.get('OPENROUTER_API_KEY');
    }

    getApiBaseUrl() {
        return this.get('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1');
    }

    getModel() {
        return this.get('OPENROUTER_MODEL', 'anthropic/claude-3-sonnet-20240229');
    }
}

// Create global instance
window.ENV = new EnvironmentConfig();

// Auto-load configuration when script loads
document.addEventListener('DOMContentLoaded', async () => {
    await window.ENV.loadConfig();
    console.log('Environment configuration ready');
});