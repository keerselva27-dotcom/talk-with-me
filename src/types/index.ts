export type Screen = 'welcome' | 'intro' | 'session' | 'complete' | 'assistant' | 'languages' | 'support';
export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'paused' | 'error';

export interface Recording {
  blob: Blob;
  durationSec: number;
  mimeType: string;
}

export interface Language {
  code: string;
  name: string;
  native: string;
  /** Is the app interface actually translated into this language? */
  interfaceAvailable: boolean;
}

export interface Professional {
  id: string;
  name: string;
  title: string;
  specialisations: string[];
  languages: string[];
  about: string;
  slots: string[];
}

export type RecorderErrorKind = 'denied' | 'no-device' | 'busy' | 'unsupported' | 'insecure' | 'failed' | 'empty';
export interface RecorderError { kind: RecorderErrorKind; message: string }
