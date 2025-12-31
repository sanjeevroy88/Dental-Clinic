
export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export interface PatientData {
  name?: string;
  age?: string;
  phone?: string;
  problem?: string;
  preferredTime?: string;
}

export interface AnalysisResult {
  findings: string[];
  recommendation: string;
  urgency: 'Low' | 'Medium' | 'High';
}

export enum AppTab {
  CHAT = 'chat',
  ANALYZE = 'analyze',
  VISUALIZE = 'visualize'
}
