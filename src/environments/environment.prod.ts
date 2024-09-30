export const environment = {
  production: true,
  environment: "prod",
  get baseUrl() {
    const baseUrlFromEnv = (window as any).env.APP_BASE_URL;
    return baseUrlFromEnv ? baseUrlFromEnv : "http://api.kvarteret.no/api/";
  },
  get buildDate() {
    const buildDateFromEnv = (window as any).env.APP_BUILD_DATE;
    return buildDateFromEnv ? buildDateFromEnv : "unknown";
  },
};

(window as unknown as any).environment = environment;
