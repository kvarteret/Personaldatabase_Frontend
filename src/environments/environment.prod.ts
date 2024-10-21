export const environment = {
  production: true,
  environment: "prod",
  get baseUrl() {
    const baseUrlFromEnv = (window as any).env ? (window as any).env.APP_BASE_URL : undefined;
    return baseUrlFromEnv ? baseUrlFromEnv : "https://api.kvarteret.no/api/";
  },
  get buildDate() {
    const buildDateFromEnv = (window as any).env ? (window as any).env.APP_BUILD_DATE : undefined;
    return buildDateFromEnv ? buildDateFromEnv : "unknown";
  },
};

(window as any).environment = environment;
