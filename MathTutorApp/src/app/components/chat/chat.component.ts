import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MarkdownModule } from 'ngx-markdown';
import { GeminiService } from '../../services/gemini.service';

interface Message {
  text: string;
  isBot: boolean;
  image?: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, MarkdownModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent {
  messages: Message[] = [
    { text: '¡Hola! Soy tu profesor de Álgebra. Sube una foto o pregúntame algo.', isBot: true }
  ];
  
  userInput = '';
  isLoading = false;
  selectedImage: string | null = null;

  constructor(private geminiService: GeminiService) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImage = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  sendMessage() {
    if (!this.userInput && !this.selectedImage) return;

    const currentText = this.userInput;
    const currentImage = this.selectedImage;

    this.messages.push({
      text: currentText,
      isBot: false,
      image: currentImage || undefined
    });

    this.userInput = '';
    this.selectedImage = null;
    this.isLoading = true;

    this.geminiService.sendMessage(currentText || 'Explica esta imagen', currentImage || undefined)
      .subscribe({
        next: (response) => {
          this.messages.push({
            text: response,
            isBot: true
          });
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.messages.push({
            text: '❌ Error de conexión.',
            isBot: true
          });
          this.isLoading = false;
        }
      });
  }
}
