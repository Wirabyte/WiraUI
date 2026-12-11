import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering } from '@angular/ssr';
import { ssrConfig } from './config';
import { SsrPage } from './page';

const serverConfig = mergeApplicationConfig(ssrConfig, { providers: [provideServerRendering()] });

const bootstrap = (context: BootstrapContext) => bootstrapApplication(SsrPage, serverConfig, context);

export default bootstrap;
