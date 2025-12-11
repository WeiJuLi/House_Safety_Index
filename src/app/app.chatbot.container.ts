import {
  Component,
  output,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ChatbotService,
  ChatMessage,
  ChatHistoryItem,
} from './services/chatbot.service';
import { HSICalculationService } from './services/hsi-calculator.service';
import { AppChatComponent } from './app.chat.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat-container',
  standalone: true,
  imports: [CommonModule, AppChatComponent],
  template: `
    <app-chat
      [messages]="messages()"
      [isLoading]="isLoading()"
      [errorMessage]="errorMessage()"
      (sendMessage)="onSendMessage($event)"
      (closeChat)="onClose()"
    ></app-chat>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppChatBotContainerComponent implements OnDestroy {
  private chatbotService = inject(ChatbotService);
  private hsiService = inject(HSICalculationService);
  private cdr = inject(ChangeDetectorRef);
  private subscription?: Subscription;

  messages = signal<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: '👋 Hi there! Need help understanding the House Safety Index?',
      timestamp: new Date(),
    },
    {
      id: '2',
      role: 'assistant',
      content:
        'Try selecting a ZIP code on the map to see crime trends and housing info.',
      timestamp: new Date(),
    },
  ]);

  // For API history
  private chatHistory: ChatHistoryItem[] = [];

  isLoading = signal(false);
  errorMessage = signal('');

  // For what?
  closeChat = output<void>();

  onSendMessage(query: string): void {
    if (!query.trim() || this.isLoading()) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query.trim(),
      timestamp: new Date(),
    };

    this.messages.update((msgs) => [...msgs, userMessage]);

    this.chatHistory.push({
      role: 'user',
      content: query.trim(),
    });

    if (this.chatHistory.length > 10) {
      this.chatHistory = this.chatHistory.slice(-10);
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.cdr.markForCheck();

    const weights = this.hsiService.weights();

    const apiWeights = {
      growth_w1: weights.homeValueWeight / 100,
      safety_w2: weights.safetyValueWeight / 100,
    };

    this.subscription = this.chatbotService
      .sendMessage(query.trim(), {
        history: this.chatHistory.length > 0 ? this.chatHistory : undefined,
        currentZip: undefined,
        weights: apiWeights,
      })
      .subscribe({
        next: (response) => {
          this.chatHistory.push({
            role: 'model',
            content: response.response,
          });

          if (this.chatHistory.length > 10) {
            this.chatHistory = this.chatHistory.slice(-10);
          }

          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: response.response,
            timestamp: new Date(),
          };

          this.messages.update((msgs) => [...msgs, assistantMessage]);
          this.isLoading.set(false);
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Chat API error:', error);
          this.errorMessage.set(
            'Failed to send message. Please try again later.'
          );
          this.isLoading.set(false);
          this.cdr.markForCheck();
        },
      });
  }

  onClose(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.closeChat.emit();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
