export const environment = {
  production: true,
  get baseUrl() {
    return window.env.APP_BASE_URL
      ? window.env.APP_BASE_URL
      : "http://localhost:5000/api/";
  },
  environment: "prod",
  get buildDate() {
    return window.env.APP_BUILD_DATE ? window.env.APP_BUILD_DATE : "unknown";
  },
};

(window as unknown as any).environment = environment;
