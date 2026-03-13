// Environment configuration
interface EnvConfig {
  searchApiUrl: string;
  bookingApiUrl: string;
  apiTimeout: number;
  environment: 'development' | 'staging' | 'production';
  enableLogging: boolean;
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
    // In production (Vercel): set VITE_SEARCH_API_URL & VITE_BOOKING_API_URL to live backend URLs
    searchApiUrl: env.VITE_SEARCH_API_URL || (env.MODE === 'development' ? '' : undefined) || '',
    bookingApiUrl: env.VITE_BOOKING_API_URL || (env.MODE === 'development' ? '' : undefined) || '',
    apiTimeout: Number(env.VITE_API_TIMEOUT) || 30000,
    environment: (env.VITE_ENVIRONMENT as EnvConfig['environment']) || 'development',
    enableLogging: env.VITE_ENABLE_LOGGING === 'true' || env.MODE === 'development',
  };
};

export const config = getEnvConfig();
