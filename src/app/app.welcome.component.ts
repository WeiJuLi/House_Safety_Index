import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppHeaderComponent } from './app.header.component';
import { AppTutorialComponent } from './app.tutorial.component';
import { AppDcMapComponent } from './app.dc.map.component';
import { AppChatBotContainerComponent } from './app.chatbot.container';
import { AppFormContainerComponent } from './app.form.container.component'; 
import { User } from '../types/models/user-model';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [
    CommonModule,
    AppHeaderComponent,
    AppTutorialComponent,
    AppDcMapComponent,
    AppChatBotContainerComponent,
    AppFormContainerComponent
  ],
  template: `
    <app-header [user]="user" (userChange)="userChange($event)"></app-header>
    <div class="map-container">
      <app-dc-map></app-dc-map>
      <button
        *ngIf="!tutorialIsOpen"
        class="tutorial-button"
        (click)="openTutorial()"
      >
        Tutorial
      </button>
      <app-tutorial
        *ngIf="tutorialIsOpen"
        class="tutorial-overlay"
        (closeTutorial)="closeTutorial()"
      ></app-tutorial>

      <app-form-container></app-form-container>

      <button *ngIf="!chatIsOpen" class="chat-button" (click)="openChat()">
        Chat
      </button>
      <app-chat-container
        *ngIf="chatIsOpen"
        class="chat-overlay"
        (closeChat)="closeChat()"
      ></app-chat-container>
    </div>
  `,
  styleUrl: './app.welcome.component.css',
})
export class AppWelcomeComponent {
  user: User | string = 'Guest';
  title = 'My Angular App';
  val = ''; // If 開啟 strict mode: Property 'val' does not exist on type 'AppRootComponent'.
  tutorialIsOpen: boolean = true;
  chatIsOpen: boolean = false;

  userChange($event: User | string): void {
    this.user = $event;
  }

  closeTutorial(): void {
    this.tutorialIsOpen = false;
  }

  openTutorial(): void {
    this.tutorialIsOpen = true;
  }

  closeChat(): void {
    this.chatIsOpen = false;
  }

  openChat(): void {
    this.chatIsOpen = true;
  }

}
