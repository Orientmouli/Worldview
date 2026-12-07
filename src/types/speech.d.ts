// Minimal ambient types for the Web Speech API's SpeechRecognition — not yet part
// of TypeScript's standard DOM lib, and only vendor-prefixed in some browsers.
// Only the shape the Audio tab's voice Q&A actually uses is declared.

declare global {
  interface SpeechRecognitionResultEvent extends Event {
    results: { [index: number]: { [index: number]: { transcript: string } } };
  }

  interface SpeechRecognitionInstance extends EventTarget {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    start(): void;
    stop(): void;
    onstart: (() => void) | null;
    onend: (() => void) | null;
    onerror: (() => void) | null;
    onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  }

  interface SpeechRecognitionConstructor {
    new (): SpeechRecognitionInstance;
  }

  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export {};
