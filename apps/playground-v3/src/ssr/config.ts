import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { appConfig } from '../app/app.config';

/** The playground's own configuration (WiraUI as `ng add` set it up), with hydration turned on. */
export const ssrConfig: ApplicationConfig = mergeApplicationConfig(appConfig, {
  providers: [provideClientHydration(withEventReplay())],
});
