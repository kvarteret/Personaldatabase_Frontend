export const environment = {
  production: true,
  environment: "prod",
  get baseUrl() {
    const baseUrlFromEnv = (window as any).env.APP_BASE_URL;
    return baseUrlFromEnv ? baseUrlFromEnv : "https://api.kvarteret.no/api/";
  },
  get buildDate() {
    const buildDateFromEnv = (window as any).env.APP_BUILD_DATE;
    return buildDateFromEnv ? buildDateFromEnv : "unknown";
  },
};

(window as any).environment = environment;
