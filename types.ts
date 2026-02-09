export enum ThreatLevel {
  SAFE = 'SAFE',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL'
}

export interface LogEntry {
  id: string;
  sender: 'caller' | 'user' | 'system';
  text: string;
  timestamp: number;
}

export enum AppMode {
  SIMULATION = 'SIMULATION',
  LIVE = 'LIVE'
}

// Gemini specific types for responses if needed explicitly
export interface SearchResult {
  title: string;
  uri: string;
}
