import { LLMConfig, Resume, JobAnalysis, STORAGE_KEYS } from '../types';

export const storage = {
  // LLM Configuration
  async getLLMConfig(): Promise<LLMConfig | null> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.LLM_CONFIG);
    return result[STORAGE_KEYS.LLM_CONFIG] || null;
  },

  async setLLMConfig(config: LLMConfig): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.LLM_CONFIG]: config });
  },

  // Resume
  async getResume(): Promise<Resume | null> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.RESUME);
    return result[STORAGE_KEYS.RESUME] || null;
  },

  async setResume(resume: Resume): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.RESUME]: resume });
  },

  async deleteResume(): Promise<void> {
    await chrome.storage.local.remove(STORAGE_KEYS.RESUME);
  },

  // Last Analysis
  async getLastAnalysis(): Promise<JobAnalysis | null> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.LAST_ANALYSIS);
    return result[STORAGE_KEYS.LAST_ANALYSIS] || null;
  },

  async setLastAnalysis(analysis: JobAnalysis): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.LAST_ANALYSIS]: analysis });
  }
};
