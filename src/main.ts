import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

if (environment.production) {
    enableProdMode();
    // window.console.log = function () { }; Implement this to remove console.log() in production build
}

console.info("Using environment: ", environment);

platformBrowserDynamic().bootstrapModule(AppModule);
