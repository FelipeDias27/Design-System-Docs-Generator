
// Manual type definition for import.meta.env to fix TypeScript errors
// because /// <reference types="vite/client" /> was not working.
interface ImportMetaEnv {
  readonly VITE_API_KEY?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_SPREADSHEET_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}
