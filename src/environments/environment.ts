// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `environment.ts`, but if you do
// `ng build --env=prod` then `environment.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `.angular-cli.json`.

export const environment = {
  production: false,
  get baseUrl() {
    return window.env.APP_BASE_URL
      ? window.env.APP_BASE_URL
      : "http://localhost:5000/api/";
  },
  environment: "normal",
  get buildDate() {
    return window.env.APP_BUILD_DATE ? window.env.APP_BUILD_DATE : "unknown";
  },
};

(window as unknown as any).environment = environment;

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
