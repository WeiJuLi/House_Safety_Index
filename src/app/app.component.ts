import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppWelcomeComponent } from './app.welcome.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppWelcomeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'my-angular-app';
}
