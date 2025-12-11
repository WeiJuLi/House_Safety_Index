import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }

export interface ChatRequest {
    query: string;
    history?: ChatHistoryItem[];
    client_context?: ClientContext;
}

export interface ChatHistoryItem {
    role: 'user' | 'model';
    content: string;
}

export interface ClientContext {
    current_zip?: string;
    weights?: {
        growth_w1: number;
        safety_w2: number;
    };
}

export interface ChatResponse {
    response: string;
    data_sources?: any[];
}

@Injectable ({
    providedIn: 'root'
})
export class ChatbotService {
    private http = inject(HttpClient);


sendMessage(
    query: string,
    options?: {
      history?: ChatHistoryItem[];
      currentZip?: string;
      weights?: { growth_w1: number; safety_w2: number };
    }
  ): Observable<ChatResponse> {
    const requestBody: ChatRequest = {
      query: query,
    };
  

    if (options?.history && options.history.length > 0) {
      requestBody.history = options.history;
    }
  

    if (options?.currentZip || options?.weights) {
      requestBody.client_context = {};
      
      if (options.currentZip) {
        requestBody.client_context.current_zip = options.currentZip;
      }
      
      if (options.weights) {
        requestBody.client_context.weights = {
          growth_w1: options.weights.growth_w1,
          safety_w2: options.weights.safety_w2,
        };
      }
    }
  
    return this.http.post<ChatResponse>(
      'https://dc-crime-chatbot.onrender.com/api/chat',
      requestBody
    );
  }
}