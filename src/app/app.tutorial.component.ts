import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tutorial',
  standalone: true,
  template: `
    <button
      (click)="close()"
      class="tutorial-close-button"
      aria-label="Close tutorial"
    >
    X
    </button>
    <h2>Quick Start Guide</h2>
    <p>1. Click on one of the zip code areas on the map</p>
    <p>2. A popup window will show up with the crime statistics and housing information</p>
    <p>3. Adjust the weights for the HSI index formula</p>
  `,
  imports: [CommonModule],
  styleUrl: './app.tutorial.component.css',
})
export class AppTutorialComponent {
  // create a output event called closeTutorial
  @Output() closeTutorial = new EventEmitter<void>();
  close(): void {
    // 子元件主動發出一個事件，事件名稱是 close，但沒有任何資料內容（void = nothing）。也就是：「我關閉了，請父層知道這件事」。
    this.closeTutorial.emit();
  }
}
