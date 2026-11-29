export type ListenOptions = {
  onInterim?: (text: string) => void;
  signal?: AbortSignal;
};

export interface VoiceProvider {
  speak(text: string, lang: string): Promise<void>;
  listen(lang: string, options?: ListenOptions): Promise<string>;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

type BrowserSpeechRecognition = EventTarget & {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
};

type BrowserSpeechRecognitionEvent = Event & {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
};

type BrowserSpeechRecognitionErrorEvent = Event & {
  error: string;
  message?: string;
};

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return (
    speechWindow.SpeechRecognition ??
    speechWindow.webkitSpeechRecognition ??
    null
  );
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export type VoiceErrorCode =
  | "unsupported"
  | "permission"
  | "cancelled"
  | "failed";

export class VoiceError extends Error {
  code: VoiceErrorCode;

  constructor(message: string, code: VoiceErrorCode = "failed") {
    super(message);
    this.name = "VoiceError";
    this.code = code;
  }
}

const browserProvider: VoiceProvider = {
  speak(text, lang) {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        reject(new VoiceError("Speech synthesis is not supported.", "unsupported"));
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.9;
      const voices = window.speechSynthesis.getVoices();
      const matched = voices.find((voice) =>
        voice.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)),
      );
      if (matched) {
        utterance.voice = matched;
      }
      utterance.onend = () => resolve();
      utterance.onerror = (event) => {
        const error = (event as SpeechSynthesisErrorEvent).error;
        if (error === "interrupted" || error === "canceled") {
          resolve();
          return;
        }
        reject(new VoiceError("Speech synthesis failed.", "failed"));
      };
      window.speechSynthesis.speak(utterance);
    });
  },

  listen(lang, options = {}) {
    return new Promise((resolve, reject) => {
      const Recognition = getSpeechRecognitionConstructor();
      if (!Recognition) {
        reject(new VoiceError("Speech recognition is not supported.", "unsupported"));
        return;
      }

      const recognition = new Recognition();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let settled = false;
      let lastTranscript = "";

      const finish = (fn: () => void) => {
        if (settled) {
          return;
        }
        settled = true;
        options.signal?.removeEventListener("abort", onAbort);
        fn();
      };

      const onAbort = () => {
        recognition.abort();
        finish(() => {
          if (lastTranscript.trim()) {
            resolve(lastTranscript.trim());
          } else {
            reject(new VoiceError("Listening was cancelled.", "cancelled"));
          }
        });
      };

      if (options.signal) {
        if (options.signal.aborted) {
          onAbort();
          return;
        }
        options.signal.addEventListener("abort", onAbort);
      }

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          transcript += event.results[i][0]?.transcript ?? "";
        }
        lastTranscript = transcript.trim();
        options.onInterim?.(lastTranscript);

        const last = event.results[event.results.length - 1];
        if (last?.isFinal && lastTranscript) {
          recognition.stop();
          finish(() => resolve(lastTranscript));
        }
      };

      recognition.onerror = (event) => {
        finish(() =>
          reject(
            new VoiceError(
              event.error === "not-allowed"
                ? "Microphone permission was denied."
                : "Speech recognition failed.",
              event.error === "not-allowed" ? "permission" : "failed",
            ),
          ),
        );
      };

      recognition.onend = () => {
        finish(() => {
          if (lastTranscript) {
            resolve(lastTranscript);
          } else {
            reject(new VoiceError("No speech was detected.", "failed"));
          }
        });
      };

      try {
        recognition.start();
      } catch {
        finish(() =>
          reject(
            new VoiceError("Speech recognition could not start.", "failed"),
          ),
        );
      }
    });
  },
};

export function createVoiceProvider(name: string = "browser"): VoiceProvider {
  switch (name || "browser") {
    // Add other providers here (for example Sarvam) without changing call sites.
    case "browser":
    default:
      return browserProvider;
  }
}

export function waitForVoices(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      resolve();
      return;
    }
    if (window.speechSynthesis.getVoices().length > 0) {
      resolve();
      return;
    }
    const timeout = window.setTimeout(() => resolve(), 700);
    window.speechSynthesis.addEventListener(
      "voiceschanged",
      () => {
        window.clearTimeout(timeout);
        resolve();
      },
      { once: true },
    );
  });
}

export function resolveSpeakLang(lang: string): string {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return lang.startsWith("kn") ? "hi-IN" : lang;
  }
  if (!lang.toLowerCase().startsWith("kn")) {
    return lang;
  }
  const hasKannada = window.speechSynthesis
    .getVoices()
    .some((voice) => voice.lang.toLowerCase().startsWith("kn"));
  return hasKannada ? "kn-IN" : "hi-IN";
}

