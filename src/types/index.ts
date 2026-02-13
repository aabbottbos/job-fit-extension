// LLM Provider Types
export type LLMProvider = 'openai' | 'anthropic' | 'google' | 'openrouter';

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
}

export interface LLMModel {
  id: string;
  name: string;
}

export const LLM_MODELS: Record<LLMProvider, LLMModel[]> = {
  openai: [
    { id: 'gpt-4-turbo-preview', name: 'GPT-4 Turbo' },
    { id: 'gpt-4', name: 'GPT-4' },
    { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
  ],
  anthropic: [
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
    { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
    { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet' }
  ],
  google: [
    { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash (Preview) 🚀' },
    { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro (Preview) 🚀' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
    { id: 'gemini-pro-latest', name: 'Gemini Pro (Latest)' },
    { id: 'gemini-flash-latest', name: 'Gemini Flash (Latest)' }
  ],
  openrouter: [
    { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet' },
    { id: 'openai/gpt-4-turbo', name: 'GPT-4 Turbo' },
    { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5' }
  ]
};

// Resume Types
export interface Resume {
  id: string;
  name: string;
  content: string;
  fileName: string;
  uploadDate: number;
  source: 'local' | 'google-drive';
  googleDriveFileId?: string;
}

// Job Analysis Types
export interface JobAnalysis {
  id: string;
  resumeId: string;
  resumeName: string;
  fitScore: number;
  strengths: string[];
  criticalGaps: string[];
  realityCheck: string;
  recommendation: 'apply' | 'upskill' | 'look-elsewhere';
  fullAnalysis: string;
  prompt?: string;
  jobUrl: string;
  jobTitle?: string;
  analyzedAt: number;
}

// Job Detection Types
export interface DetectedJob {
  description: string;
  title?: string;
  confidence: number;
}

// Storage Keys
export const STORAGE_KEYS = {
  LLM_CONFIG: 'llmConfig',
  RESUME: 'resume', // deprecated - kept for migration
  RESUMES: 'resumes',
  ACTIVE_RESUME_ID: 'activeResumeId',
  LAST_ANALYSIS: 'lastAnalysis', // deprecated - kept for migration
  ANALYSIS_HISTORY: 'analysisHistory'
} as const;

// Messages for background script communication
export type MessageType =
  | 'ANALYZE_JOB'
  | 'GET_SELECTED_TEXT'
  | 'DETECT_JOB'
  | 'OPEN_SIDE_PANEL';

export interface Message {
  type: MessageType;
  payload?: any;
}

export interface AnalyzeJobPayload {
  jobDescription: string;
  jobTitle?: string;
  jobUrl: string;
}
