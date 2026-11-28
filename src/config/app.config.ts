import environments from './environments.json';

export type AppEnvironment = 'development' | 'staging' | 'production';

export interface EnvironmentConfig {
  frontendUrl: string;
  backendUrl: string;
  apiUrl: string;
  socketUrl: string;
  features?: {
    debug?: boolean;
    enableBots?: boolean;
    [key: string]: any;
  };
  [key: string]: any;
}

/**
 * Resolves active environment from VITE_APP_ENV or VITE_USER_NODE_ENV or mode
 * Defaults to 'development'
 */
const rawEnv = (
  import.meta.env.VITE_APP_ENV ||
  import.meta.env.MODE ||
  'development'
).toLowerCase();

export const currentEnv: AppEnvironment =
  rawEnv.includes('prod')
    ? 'production'
    : rawEnv.includes('stag')
    ? 'staging'
    : 'development';

const envMap: Record<AppEnvironment, EnvironmentConfig> = environments as Record<
  AppEnvironment,
  EnvironmentConfig
>;

const selectedConfig = envMap[currentEnv] || envMap.development;

export const appConfig: EnvironmentConfig = {
  ...selectedConfig,
  // Allow explicit .env overrides if present
  apiUrl: import.meta.env.VITE_API_URL || selectedConfig.apiUrl,
  frontendUrl: import.meta.env.VITE_FRONTEND_URL || selectedConfig.frontendUrl,
  backendUrl: import.meta.env.VITE_BACKEND_URL || selectedConfig.backendUrl,
  socketUrl:
    import.meta.env.VITE_SOCKET_URL ||
    (import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
      : selectedConfig.socketUrl),
};

export default appConfig;
