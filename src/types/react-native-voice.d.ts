declare module '@react-native-voice/voice' {
  import { EmitterSubscription } from 'react-native';

  export type SpeechResultsEvent = { value?: string[] };
  export type SpeechErrorEvent = { error?: unknown };
  export type SpeechEndEvent = Record<string, unknown>;

  type Listener = (e: any) => void;

  class VoiceModule {
    static onSpeechResults?: (e: SpeechResultsEvent) => void;
    static onSpeechError?: (e: SpeechErrorEvent) => void;
    static onSpeechEnd?: (e: SpeechEndEvent) => void;

    static start(locale: string): Promise<void>;
    static stop(): Promise<void>;
    static destroy(): Promise<void>;
    static removeAllListeners(): void;
    static addListener(event: string, listener: Listener): EmitterSubscription;
  }

  export default VoiceModule;
}
