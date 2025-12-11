import {
  Component,
  input,
  output,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ChatMessage } from './services/chatbot.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.chat.component.html',
  styleUrl: './app.chat.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppChatComponent {
  private fb = inject(FormBuilder);
  private sanitizer = inject(DomSanitizer);

  messages = input<ChatMessage[]>([]);
  isLoading = input<boolean>(false);
  errorMessage = input<string>('');

  sendMessage = output<string>();
  closeChat = output<void>();

  messageForm: FormGroup;

  constructor() {
    this.messageForm = this.fb.nonNullable.group({
      message: ['', [Validators.required, Validators.minLength(1)]],
    });
  }

  /**
   * 簡單的 Markdown 轉 HTML（支援基本格式）
   */
  formatMarkdown(text: string): SafeHtml {
    if (!text) return '';

    let html = text
      // 粗體
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // 斜體
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // 行內代碼
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      // 代碼塊
      .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
      // 連結
      .replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener">$1</a>'
      )
      // 換行
      .replace(/\n/g, '<br>');

    return this.sanitizer.sanitize(1, html) || '';
  }

  onSubmit(): void {
    if (this.messageForm.valid && !this.isLoading()) {
      const message = this.messageForm.get('message')?.value?.trim();
      if (message) {
        this.sendMessage.emit(message);
        this.messageForm.reset();
      }
    } else {
      this.messageForm.markAllAsTouched();
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmit();
    }
  }

  onClose(): void {
    this.closeChat.emit();
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  get messageControl() {
    return this.messageForm.get('message');
  }
}
