// Environment configuration
interface EnvConfig {
  searchApiUrl: string;
  bookingApiUrl: string;
  apiTimeout: number;
  environment: 'development' | 'staging' | 'production';
  enableLogging: boolean;
  dashboardSearchEnabled: boolean;
  enableMarkups: boolean;
}

const getEnvConfig = (): EnvConfig => {
  const env = import.meta.env;

  if (env.MODE === 'development' || env.VITE_ENABLE_LOGGING === 'true') {
    console.log('🌐 Environment variables loaded:', {
      VITE_SEARCH_API_URL: env.VITE_SEARCH_API_URL,
      VITE_BOOKING_API_URL: env.VITE_BOOKING_API_URL,
      MODE: env.MODE,
    });
  }

  return {
    // In local dev: leave empty → Vite proxy routes to correct port
    // In production (Vercel/AWS): set VITE_SEARCH_API_URL to live backend domain (e.g. https://klartravels.com)
    // We safely strip any trailing /api/search or /api/booking so it doesn't get duplicated by api.config.ts
    searchApiUrl: (env.VITE_SEARCH_API_URL || (env.MODE === 'development' ? '' : undefined) || '').replace(/\/api\/search\/?$/, ''),
    bookingApiUrl: (env.VITE_BOOKING_API_URL || (env.MODE === 'development' ? '' : undefined) || '').replace(/\/api\/booking\/?$/, ''),
    apiTimeout: Number(env.VITE_API_TIMEOUT) || 30000,
    environment: (env.VITE_ENVIRONMENT as EnvConfig['environment']) || 'development',
    enableLogging: env.VITE_ENABLE_LOGGING === 'true' || env.MODE === 'development',
    dashboardSearchEnabled: env.VITE_DASHBOARD_SEARCH === 'true',
    enableMarkups: true, // Forcing to true to bypass old cached .env values in the running dev server
  };
};

export const config = getEnvConfig();
