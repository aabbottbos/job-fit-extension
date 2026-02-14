import React, { useState, useEffect } from 'react';
import { Resume, LLMConfig, JobAnalysis } from '../types';
import { storage } from '../services/storage';
import { checkLicenseStatus, incrementAnalysisCount, LicenseStatus } from '../services/licensing';
import ResumeUpload from './components/ResumeUpload';
import AnalysisResults from './components/AnalysisResults';
import ResumeManager from './components/ResumeManager';
import AnalysisHistory from './components/AnalysisHistory';
import UpgradePrompt from './components/UpgradePrompt';
import LicenseBanner from './components/LicenseBanner';

const App: React.FC = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);
  const [llmConfig, setLLMConfig] = useState<LLMConfig | null>(null);
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<JobAnalysis[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResumeUpload, setShowResumeUpload] = useState(false);
  const [showResumeManager, setShowResumeManager] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus | null>(null);

  useEffect(() => {
    loadData();

    // Listen for analysis updates from background script
    chrome.runtime.onMessage.addListener(handleMessage);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  const handleMessage = async (message: any) => {
    if (message.type === 'ANALYSIS_STARTED') {
      setIsAnalyzing(true);
      setError(null);
    } else if (message.type === 'ANALYSIS_COMPLETE') {
      setIsAnalyzing(false);
      setAnalysis(message.analysis);
      // Increment analysis count after successful analysis
      await incrementAnalysisCount();
      // Reload license status to update remaining count
      const status = await checkLicenseStatus();
      setLicenseStatus(status);
    } else if (message.type === 'ANALYSIS_ERROR') {
      setIsAnalyzing(false);
      setError(message.error);
    }
  };

  const loadData = async () => {
    try {
      const [resumesData, activeId, configData, lastAnalysis, history, status] = await Promise.all([
        storage.getResumes(),
        storage.getActiveResumeId(),
        storage.getLLMConfig(),
        storage.getLastAnalysis(),
        storage.getAnalysisHistory(),
        checkLicenseStatus()
      ]);

      setResumes(resumesData);
      setActiveResumeId(activeId);
      setLLMConfig(configData);
      setAnalysis(lastAnalysis);
      setAnalysisHistory(history);
      setLicenseStatus(status);

      // Migrate old data if needed
      if (resumesData.length === 0) {
        const oldResume = await storage.getResume();
        if (oldResume) {
          await loadData(); // Reload after migration
        }
      }
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleResumeUploadComplete = async () => {
    await loadData();
    setShowResumeUpload(false);
  };

  const handleResumeSelect = async (resumeId: string) => {
    try {
      await storage.setActiveResumeId(resumeId);
      setActiveResumeId(resumeId);
    } catch (err) {
      console.error('Error selecting resume:', err);
    }
  };

  const handleResumeDelete = async (resumeId: string) => {
    try {
      await storage.deleteResume(resumeId);
      await loadData();
    } catch (err) {
      console.error('Error deleting resume:', err);
    }
  };

  const handleAnalysisSelect = (selectedAnalysis: JobAnalysis) => {
    setAnalysis(selectedAnalysis);
    setShowHistory(false);
  };

  const handleAnalysisDelete = async (analysisId: string) => {
    try {
      await storage.deleteAnalysis(analysisId);
      await loadData();
    } catch (err) {
      console.error('Error deleting analysis:', err);
    }
  };

  const handleClearHistory = async () => {
    try {
      await storage.clearAnalysisHistory();
      await loadData();
    } catch (err) {
      console.error('Error clearing history:', err);
    }
  };

  const handleCheckFit = async () => {
    const activeResume = resumes.find(r => r.id === activeResumeId);
    if (!activeResume || !llmConfig) return;

    // Check license status before proceeding
    if (licenseStatus && !licenseStatus.canAnalyze) {
      setError(licenseStatus.reason || 'You have reached your free analysis limit. Please upgrade to continue.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      // Get active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (!tab.id) {
        throw new Error('No active tab found');
      }

      // Send message to background script to start analysis
      chrome.runtime.sendMessage({
        type: 'ANALYZE_JOB',
        payload: {
          tabId: tab.id
        }
      });
    } catch (err) {
      setIsAnalyzing(false);
      setError(err instanceof Error ? err.message : 'Failed to start analysis');
    }
  };

  const openSettings = () => {
    chrome.runtime.openOptionsPage();
  };

  // Show welcome screen if no resume
  if (resumes.length === 0 && !showResumeUpload) {
    return (
      <div className="container">
        <div className="card" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '24px', marginBottom: '12px' }}>Welcome to JobFit</h1>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Get brutally honest AI-powered analysis of how well you fit job descriptions
          </p>
          <button
            className="button button-primary"
            onClick={() => setShowResumeUpload(true)}
            style={{ marginBottom: '12px' }}
          >
            Upload Resume to Get Started
          </button>
          <br />
          <button
            className="button button-secondary"
            onClick={openSettings}
          >
            Configure AI Settings
          </button>
        </div>
      </div>
    );
  }

  const activeResume = resumes.find(r => r.id === activeResumeId);

  return (
    <div className="container">
      {/* Configuration Warning */}
      {!llmConfig && (
        <div className="card" style={{ backgroundColor: '#fef3c7', border: '1px solid #fbbf24' }}>
          <p style={{ margin: 0, fontSize: '14px', color: '#92400e' }}>
            ⚠️ Please configure your AI settings before analyzing jobs.{' '}
            <button
              onClick={openSettings}
              style={{ color: '#92400e', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: 0, font: 'inherit' }}
            >
              Open Settings
            </button>
          </p>
        </div>
      )}

      {/* License Status Banner */}
      {licenseStatus && !licenseStatus.isLicensed && (
        <LicenseBanner remainingFreeAnalyses={licenseStatus.remainingFreeAnalyses} />
      )}

      {/* Navigation Tabs */}
      <div className="card" style={{ padding: '8px' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => {
              setShowResumeManager(false);
              setShowHistory(false);
              setShowResumeUpload(false);
            }}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              backgroundColor: !showResumeManager && !showHistory && !showResumeUpload ? '#3b82f6' : 'transparent',
              color: !showResumeManager && !showHistory && !showResumeUpload ? 'white' : '#6b7280',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            Check Fit
          </button>
          <button
            onClick={() => {
              setShowResumeManager(true);
              setShowHistory(false);
              setShowResumeUpload(false);
            }}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              backgroundColor: showResumeManager ? '#3b82f6' : 'transparent',
              color: showResumeManager ? 'white' : '#6b7280',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            Resumes ({resumes.length})
          </button>
          <button
            onClick={() => {
              setShowHistory(true);
              setShowResumeManager(false);
              setShowResumeUpload(false);
            }}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              backgroundColor: showHistory ? '#3b82f6' : 'transparent',
              color: showHistory ? 'white' : '#6b7280',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            History ({analysisHistory.length})
          </button>
        </div>
      </div>

      {/* Resume Manager Tab */}
      {showResumeManager && !showResumeUpload && (
        <ResumeManager
          resumes={resumes}
          activeResumeId={activeResumeId}
          onSelectResume={handleResumeSelect}
          onDeleteResume={handleResumeDelete}
          onAddResume={() => setShowResumeUpload(true)}
        />
      )}

      {/* History Tab */}
      {showHistory && (
        <AnalysisHistory
          history={analysisHistory}
          onSelectAnalysis={handleAnalysisSelect}
          onDeleteAnalysis={handleAnalysisDelete}
          onClearHistory={handleClearHistory}
        />
      )}

      {/* Resume Upload */}
      {showResumeUpload && (
        <ResumeUpload
          onUploadComplete={handleResumeUploadComplete}
          onCancel={() => setShowResumeUpload(false)}
        />
      )}

      {/* Check Fit Tab */}
      {!showResumeManager && !showHistory && !showResumeUpload && (
        <>
          {/* Active Resume Display */}
          {activeResume && (
            <div className="card" style={{ backgroundColor: '#eff6ff', border: '2px solid #3b82f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#3b82f6', fontWeight: 600, marginBottom: '4px' }}>
                    ACTIVE RESUME
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 600, color: '#1e40af' }}>
                    {activeResume.name}
                  </div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>
                    {activeResume.fileName}
                  </div>
                </div>
                <button
                  className="button button-secondary"
                  onClick={() => setShowResumeManager(true)}
                  style={{ padding: '8px 12px', fontSize: '13px' }}
                >
                  Change
                </button>
              </div>
            </div>
          )}

          {/* Check Fit Button or Upgrade Prompt */}
          {activeResume && llmConfig && (
            <>
              {licenseStatus && !licenseStatus.canAnalyze ? (
                <UpgradePrompt
                  analysisCount={licenseStatus.analysisCount}
                  remainingFreeAnalyses={licenseStatus.remainingFreeAnalyses}
                />
              ) : (
                <div className="card">
                  <button
                    className="button button-primary"
                    onClick={handleCheckFit}
                    disabled={isAnalyzing}
                    style={{ width: '100%', fontSize: '16px', padding: '14px' }}
                  >
                    {isAnalyzing ? (
                      <>
                        <span className="spinner" style={{ marginRight: '8px' }}></span>
                        Checking Your Fit...
                      </>
                    ) : (
                      'Check My Fit'
                    )}
                  </button>
                  <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px', textAlign: 'center' }}>
                    Navigate to a job posting and click this button, or use <strong>Ctrl+Shift+F</strong>
                  </p>
                </div>
              )}
            </>
          )}

          {!activeResume && resumes.length > 0 && (
            <div className="card" style={{ backgroundColor: '#fef3c7', border: '1px solid #fbbf24' }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#92400e' }}>
                ⚠️ No active resume selected.{' '}
                <button
                  onClick={() => setShowResumeManager(true)}
                  style={{ color: '#92400e', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: 0, font: 'inherit' }}
                >
                  Select a resume
                </button>
              </p>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="card" style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5' }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#991b1b' }}>
                ❌ {error}
              </p>
            </div>
          )}

          {/* Analysis Results */}
          {analysis && !isAnalyzing && (
            <AnalysisResults analysis={analysis} />
          )}
        </>
      )}
    </div>
  );
};

export default App;
