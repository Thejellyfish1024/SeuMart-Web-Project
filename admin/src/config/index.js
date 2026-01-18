// Admin Configuration
const ENV = import.meta.env.MODE || "development";

const config = {
  development: {
    CLIENT_BASE_URL: "http://localhost:5173",
    ADMIN_BASE_URL: "http://localhost:5174",
    NODE_ENV: "development",
    DEBUG: true,
    LOG_LEVEL: "debug",
  },
};

// Export the configuration based on current environment
const currentConfig = config[ENV] || config.development;

export const { CLIENT_BASE_URL, ADMIN_BASE_URL, NODE_ENV, DEBUG, LOG_LEVEL } =
  currentConfig;

// Environment check utilities
export const isDevelopment = ENV === "development";
export const isProduction = ENV === "production";

export default currentConfig;
