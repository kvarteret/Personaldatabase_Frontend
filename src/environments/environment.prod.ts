export const environment = {
  production: true,
  get baseUrl() {
    return window.env.APP_BASE_URL
      ? window.env.APP_BASE_URL
      : "https://api.kvarteret.no/api/";
  },
  environment: "prod",
  get buildDate() {
    return window.env.APP_BUILD_DATE ? window.env.APP_BUILD_DATE : "unknown";
  },
};
