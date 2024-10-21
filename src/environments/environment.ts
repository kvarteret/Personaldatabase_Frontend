// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `environment.ts`, but if you do
// `ng build --env=prod` then `environment.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `.angular-cli.json`.

export const environment = {
  production: false,
  environment: "normal",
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

declare global {
  interface Window {
    env:
      | {
          APP_BUILD?: string;
          APP_BUILD_DATE?: string;
          APP_VERSION?: string;
          APP_BASE_URL?: string;
        }
      | undefined;
  }
}
