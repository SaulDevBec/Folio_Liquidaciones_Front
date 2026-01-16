export type Environment = "dev" | "prod-auth" | "prod-boveda" | "local-iis" | "local-liquid" | "prod-liquid";

interface ApiConfig {
  baseUrl: string;
}

const configs: Record<Environment, ApiConfig> = {
  dev: {
    baseUrl: "https://localhost:7153",
  },
  "prod-auth": {
    baseUrl: "https://tracusaonline.com:447",
  },
  "prod-boveda": {
    baseUrl: "https://tracusaonline.com:447/BovedaFiscalAPI",
  },
  "local-iis": {
    baseUrl: "http://localhost:9095",
  },
  "local-liquid":{
    baseUrl: "https://localhost:44381"
  },
  "prod-liquid":{
    baseUrl: "https://tracusaonline.com:447/TrackLiquidacionesAPI/"
  }
};

// Función para obtener la URL completa para un endpoint específico
export const getApiUrl = (env: Environment) => {
  const config = configs[env];
  return `${config.baseUrl}`;
};
