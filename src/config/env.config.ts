// Environment configuration
interface EnvConfig {
    apiBaseUrl: string;
    apiTimeout: number;
    environment: 'development' | 'staging' | 'production';
    enableLogging: boolean;
}

const getEnvConfig = (): EnvConfig => {
    const env = import.meta.env;

    return {
        apiBaseUrl: env.VITE_API_BASE_URL || 'http://localhost:5000/api',
        apiTimeout: Number(env.VITE_API_TIMEOUT) || 30000,
        environment: (env.VITE_ENVIRONMENT as EnvConfig['environment']) || 'development',
        enableLogging: env.VITE_ENABLE_LOGGING === 'true' || env.MODE === 'development',
    };
};

export const config = getEnvConfig();
