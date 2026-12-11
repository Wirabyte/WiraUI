import { bootstrapApplication } from '@angular/platform-browser';
import { ssrConfig } from './config';
import { SsrPage } from './page';

bootstrapApplication(SsrPage, ssrConfig).catch((err) => console.error(err));
