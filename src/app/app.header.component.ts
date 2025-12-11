import { Component, input, output, signal, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../types/models/user-model';
import { MapModeService } from './services/map-mode.service';

type LoginStatus = 'Login' | 'Logout';

@Component({
  selector: 'app-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>HSI - House Safety Index</h2>
    <div class="right-section">
      <h3>Hello! {{ displayName() }}</h3>
      <button (click)="login()">{{ loginStatus() }}</button>
      <button (click)="toggleMode()">{{ nextMode() }}</button>
    </div>
  `,
  imports: [CommonModule],
  styleUrl: './app.header.component.css',
})
export class AppHeaderComponent {

  user = input.required<User | string>();
  userChange = output<User | string>();

  private mapModeService = inject(MapModeService);

  displayName = computed(() => {
    const value = this.user();
    if (typeof value === 'string'){
      return value
    }
    return value.username;
  });

  currentMapMode = this.mapModeService.mapMode;
  nextMode = computed(() => this.currentMapMode() === 'dark' ? 'Light' : 'Dark');

  loginStatus = signal<LoginStatus>('Login');

  login() {
    this.loginStatus.update( status => status === 'Login' ? 'Logout' : 'Login' );
    if (this.loginStatus() === 'Logout') {
      const newUser: User = {
        id: 1,
        username: 'Kim',
        email: 'kim@gmail.com',
      };
      this.userChange.emit(newUser);
    } else {
      this.userChange.emit('Guest');
    }

  }

  // (click)="mapModeService.toggleMode()" 也可以 但包成 function 更好維護
  toggleMode(): void {
    this.mapModeService.toggleMode();
  }
}
