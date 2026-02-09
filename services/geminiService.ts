import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

// --- Search Grounding ---
export const verifyScamWithSearch = async (query: string): Promise<string> => {
  if (!API_KEY) return "API Key missing.";
  
  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "No information found.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    let sourceText = "";
    if (chunks) {
      const sources = chunks
        .map((c: any) => c.web?.title)
        .filter((t: any) => t)
        .join(", ");
      if (sources) sourceText = `\n\nSources: ${sources}`;
    }

    return text + sourceText;
  } catch (error) {
    console.error("Search verification failed:", error);
    return "Could not verify at this moment. Please check internet connection.";
  }
};

// --- Image Analysis ---
export const analyzeEvidence = async (base64Image: string): Promise<string> => {
  if (!API_KEY) return "API Key missing.";

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          {
            text: "Analyze this image. Is there any evidence of a scam, fake police uniform, or suspicious video call overlay? Answer briefly."
          }
        ]
      }
    });
    return response.text || "Analysis incomplete.";
  } catch (error) {
    console.error("Image analysis failed:", error);
    return "Failed to analyze image.";
  }
};

// --- Live API Connector ---
export class GeminiLiveConnection {
  private session: any = null;
  private audioContext: AudioContext | null = null;
  private inputProcessor: ScriptProcessorNode | null = null;
  private stream: MediaStream | null = null;

  constructor(
    private onMessage: (text: string, isUser: boolean) => void,
    private onError: (error: string) => void
  ) {}

  async connect() {
    if (!API_KEY) {
      this.onError("API Key is missing.");
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: API_KEY });
      
      this.session = await ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: async () => {
             this.startAudioStream();
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
               this.onMessage(message.serverContent.outputTranscription.text, false);
            } else if (message.serverContent?.inputTranscription) {
               this.onMessage(message.serverContent.inputTranscription.text, true);
            }
          },
          onerror: () => {
             this.onError("Connection error.");
          },
          onclose: () => {
             console.log("Session closed");
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: "You are Satark, a vigilant AI protector against 'Digital Arrest' scams. Listen to the conversation. If you hear keywords like 'CBI', 'Aadhaar', 'Money Laundering', 'Police', or 'Digital Arrest', interrupt briefly to WARN the user. If you detect distinct threats of arrest, tell the user to BLOCK immediately. Keep responses very short and urgent.",
        }
      });
    } catch (e) {
      console.error(e);
      this.onError("Failed to connect to Live API.");
    }
  }

  private async startAudioStream() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    const source = this.audioContext.createMediaStreamSource(this.stream);
    this.inputProcessor = this.audioContext.createScriptProcessor(4096, 1, 1);
    
    this.inputProcessor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = this.createBlob(inputData);
      
      if (this.session) {
          // Send audio chunks to Gemini
          // Note: using the raw sendRealtimeInput method from the session object
          // We can't await the session variable here directly if it wasn't promised, but connect returns a promise that resolves to session.
          // Since we are in onopen or after, session is set? No, connect returns a promise.
          // In the class structure, we assume connect has resolved.
          this.session.sendRealtimeInput({ media: pcmBlob });
      }
    };

    source.connect(this.inputProcessor);
    this.inputProcessor.connect(this.audioContext.destination);
  }

  private createBlob(data: Float32Array) {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    
    // Simple Base64 encode for the example, though the SDK handles blobs usually. 
    // The instruction says "media: pcmBlob" where pcmBlob is { data: base64, mimeType: ... }
    
    let binary = '';
    const bytes = new Uint8Array(int16.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);

    return {
      data: base64,
      mimeType: 'audio/pcm;rate=16000'
    };
  }

  disconnect() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
    // We don't have an explicit close on the session object in the example, 
    // but usually we just stop sending.
    this.session = null;
  }
}
