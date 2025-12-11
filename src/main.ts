import { bootstrapApplication } from '@angular/platform-browser'; // bootstrapApplication is a function that bootstraps 啟動 the application
import { appConfig } from './app/app.config';
import { AppWelcomeComponent } from './app/app.welcome.component';

bootstrapApplication(AppWelcomeComponent, appConfig);
