import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
// Asegúrate de importar ElectronService. 
// En la plantilla 'angular-electron', suele estar en core/services.
// Si te marca error en la ruta, ajusta '../core/services/electron/electron.service'
import { ElectronService } from '../core/services/electron/electron.service'; 

@Injectable({ providedIn: 'root' })
export class GeminiService {
  
  private apiKey = 'TU_CLAVE_HUGGING_FACE_AQUI';

  // Inyectamos el servicio de Electron para poder hablar con el proceso principal
  constructor(private electronService: ElectronService) { }

  sendMessage(text: string, imageBase64?: string): Observable<string> {
    // Convertimos la promesa de Electron en un Observable para que tu componente no se rompa
    return from(this.askElectron(text));
  }

  private async askElectron(text: string): Promise<string> {
    if (this.electronService.isElectron) {
      try {
        console.log('Enviando mensaje a través de Electron...');
        // Aquí usamos 'ipcRenderer.invoke' para llamar a la función que creamos en main.ts
        const result = await this.electronService.ipcRenderer.invoke('ask-ai', { 
          text: text, 
          apiKey: this.apiKey 
        });
        return result;
      } catch (error) {
        console.error('Error desde Electron:', error);
        return "Error al conectar con el profesor: " + error;
      }
    } else {
      return "Error: No estás ejecutando la app en modo Electron (usa npm start).";
    }
  }
}
