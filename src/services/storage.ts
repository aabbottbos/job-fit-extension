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

  // ===== Multiple Resumes =====

  /**
   * Get all resumes
   */
  async getResumes(): Promise<Resume[]> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.RESUMES);
    return result[STORAGE_KEYS.RESUMES] || [];
  },

  /**
   * Add a new resume
   */
  async addResume(resume: Resume): Promise<void> {
    const resumes = await this.getResumes();
    resumes.push(resume);
    await chrome.storage.local.set({ [STORAGE_KEYS.RESUMES]: resumes });
  },

  /**
   * Update an existing resume
   */
  async updateResume(resumeId: string, updates: Partial<Resume>): Promise<void> {
    const resumes = await this.getResumes();
    const index = resumes.findIndex(r => r.id === resumeId);

    if (index !== -1) {
      resumes[index] = { ...resumes[index], ...updates };
      await chrome.storage.local.set({ [STORAGE_KEYS.RESUMES]: resumes });
    }
  },

  /**
   * Delete a resume
   */
  async deleteResume(resumeId: string): Promise<void> {
    const resumes = await this.getResumes();
    const filtered = resumes.filter(r => r.id !== resumeId);
    await chrome.storage.local.set({ [STORAGE_KEYS.RESUMES]: filtered });

    // If this was the active resume, clear it
    const activeId = await this.getActiveResumeId();
    if (activeId === resumeId) {
      await this.setActiveResumeId(filtered.length > 0 ? filtered[0].id : null);
    }
  },

  /**
   * Get a specific resume by ID
   */
  async getResumeById(resumeId: string): Promise<Resume | null> {
    const resumes = await this.getResumes();
    return resumes.find(r => r.id === resumeId) || null;
  },

  /**
   * Get the active resume ID
   */
  async getActiveResumeId(): Promise<string | null> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.ACTIVE_RESUME_ID);
    return result[STORAGE_KEYS.ACTIVE_RESUME_ID] || null;
  },

  /**
   * Set the active resume ID
   */
  async setActiveResumeId(resumeId: string | null): Promise<void> {
    if (resumeId) {
      await chrome.storage.local.set({ [STORAGE_KEYS.ACTIVE_RESUME_ID]: resumeId });
    } else {
      await chrome.storage.local.remove(STORAGE_KEYS.ACTIVE_RESUME_ID);
    }
  },

  /**
   * Get the active resume
   */
  async getActiveResume(): Promise<Resume | null> {
    const activeId = await this.getActiveResumeId();
    if (!activeId) {
      return null;
    }
    return await this.getResumeById(activeId);
  },

  // ===== Legacy Resume Methods (for backward compatibility) =====

  /**
   * @deprecated Use getActiveResume() instead
   */
  async getResume(): Promise<Resume | null> {
    // Try to get from new storage first
    const activeResume = await this.getActiveResume();
    if (activeResume) {
      return activeResume;
    }

    // Fall back to old storage for migration
    const result = await chrome.storage.local.get(STORAGE_KEYS.RESUME);
    const oldResume = result[STORAGE_KEYS.RESUME];

    if (oldResume) {
      // Migrate old resume to new format
      const migratedResume: Resume = {
        id: crypto.randomUUID(),
        name: oldResume.fileName || 'My Resume',
        content: oldResume.content,
        fileName: oldResume.fileName,
        uploadDate: oldResume.uploadDate,
        source: 'local'
      };

      await this.addResume(migratedResume);
      await this.setActiveResumeId(migratedResume.id);
      await chrome.storage.local.remove(STORAGE_KEYS.RESUME);

      return migratedResume;
    }

    return null;
  },

  /**
   * @deprecated Use addResume() and setActiveResumeId() instead
   */
  async setResume(resume: Resume): Promise<void> {
    const resumes = await this.getResumes();

    // If no ID, create one
    if (!resume.id) {
      resume.id = crypto.randomUUID();
    }

    // If no name, use fileName
    if (!resume.name) {
      resume.name = resume.fileName || 'My Resume';
    }

    // If no source, default to local
    if (!resume.source) {
      resume.source = 'local';
    }

    // Check if resume already exists
    const existingIndex = resumes.findIndex(r => r.id === resume.id);

    if (existingIndex !== -1) {
      resumes[existingIndex] = resume;
    } else {
      resumes.push(resume);
    }

    await chrome.storage.local.set({ [STORAGE_KEYS.RESUMES]: resumes });
    await this.setActiveResumeId(resume.id);
  },

  // ===== Analysis History =====

  /**
   * Get all analysis history
   */
  async getAnalysisHistory(): Promise<JobAnalysis[]> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.ANALYSIS_HISTORY);
    return result[STORAGE_KEYS.ANALYSIS_HISTORY] || [];
  },

  /**
   * Add an analysis to history
   */
  async addAnalysis(analysis: JobAnalysis): Promise<void> {
    const history = await this.getAnalysisHistory();
    history.unshift(analysis); // Add to beginning

    // Keep only last 50 analyses
    const trimmedHistory = history.slice(0, 50);

    await chrome.storage.local.set({ [STORAGE_KEYS.ANALYSIS_HISTORY]: trimmedHistory });
  },

  /**
   * Delete an analysis from history
   */
  async deleteAnalysis(analysisId: string): Promise<void> {
    const history = await this.getAnalysisHistory();
    const filtered = history.filter(a => a.id !== analysisId);
    await chrome.storage.local.set({ [STORAGE_KEYS.ANALYSIS_HISTORY]: filtered });
  },

  /**
   * Clear all analysis history
   */
  async clearAnalysisHistory(): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.ANALYSIS_HISTORY]: [] });
  },

  /**
   * Get the most recent analysis
   */
  async getLastAnalysis(): Promise<JobAnalysis | null> {
    const history = await this.getAnalysisHistory();

    if (history.length > 0) {
      return history[0];
    }

    // Fall back to old storage for migration
    const result = await chrome.storage.local.get(STORAGE_KEYS.LAST_ANALYSIS);
    const oldAnalysis = result[STORAGE_KEYS.LAST_ANALYSIS];

    if (oldAnalysis) {
      // Migrate old analysis
      const migratedAnalysis: JobAnalysis = {
        id: crypto.randomUUID(),
        resumeId: 'unknown',
        resumeName: 'Unknown Resume',
        ...oldAnalysis
      };

      await this.addAnalysis(migratedAnalysis);
      await chrome.storage.local.remove(STORAGE_KEYS.LAST_ANALYSIS);

      return migratedAnalysis;
    }

    return null;
  },

  /**
   * @deprecated Use addAnalysis() instead
   */
  async setLastAnalysis(analysis: JobAnalysis): Promise<void> {
    // Ensure ID exists
    if (!analysis.id) {
      analysis.id = crypto.randomUUID();
    }

    await this.addAnalysis(analysis);
  }
};
