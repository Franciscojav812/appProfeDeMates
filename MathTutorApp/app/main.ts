// ---------------------------------------------------------
// AÑADIR ESTO AL FINAL DE app/main.ts
// ---------------------------------------------------------
import { ipcMain } from 'electron';

// Escuchamos el evento 'ask-ai' que nos manda Angular
ipcMain.handle('ask-ai', async (event, { text, apiKey }) => {
  const modelUrl = 'https://api-inference.huggingface.co/models/Qwen/Qwen2.5-7B-Instruct';
  
  console.log("Electron: Recibida petición IA:", text);

  try {
    const response = await fetch(modelUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: `<|im_start|>system\nEres un profesor de matemáticas experto. Responde en español usando LaTeX.<|im_end|>\n<|im_start|>user\n${text}<|im_end|>\n<|im_start|>assistant`,
        parameters: { 
          max_new_tokens: 1024, 
          return_full_text: false,
          temperature: 0.7 
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Electron: Error en API HuggingFace:", errorText);
      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    // Hugging Face a veces devuelve array y a veces objeto, protegemos eso:
    const result = Array.isArray(data) ? data[0].generated_text : data.generated_text;
    return result;

  } catch (error) {
    console.error("Electron: Excepción:", error);
    throw error;
  }
});
