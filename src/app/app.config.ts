import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { AppService } from './app.service';
import { MSAL_INSTANCE, MsalService } from '@azure/msal-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideAppInitializer(async() => {
      await initializeApp(inject(AppService))
    })
  ]
};

async function initializeApp(appService: AppService) {
  await appService.initialize();
}
