import React, { useState, useEffect } from 'react';
import { Resume, LLMConfig, JobAnalysis } from '../types';
import { storage } from '../services/storage';
import ResumeUpload from './components/ResumeUpload';
import ResumeStatus from './components/ResumeStatus';
import AnalysisResults from './components/AnalysisResults';

const App: React.FC = () => {
  const [resume, setResume] = useState<Resume | null>(null);
  const [llmConfig, setLLMConfig] = useState<LLMConfig | null>(null);
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResumeUpload, setShowResumeUpload] = useState(false);

  useEffect(() => {
    loadData();

    // Listen for analysis updates from background script
    chrome.runtime.onMessage.addListener(handleMessage);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  const handleMessage = (message: any) => {
    if (message.type === 'ANALYSIS_STARTED') {
      setIsAnalyzing(true);
      setError(null);
    } else if (message.type === 'ANALYSIS_COMPLETE') {
      setIsAnalyzing(false);
      setAnalysis(message.analysis);
    } else if (message.type === 'ANALYSIS_ERROR') {
      setIsAnalyzing(false);
      setError(message.error);
    }
  };

  const loadData = async () => {
    try {
      const [resumeData, configData, lastAnalysis] = await Promise.all([
        storage.getResume(),
        storage.getLLMConfig(),
        storage.getLastAnalysis()
      ]);

      setResume(resumeData);
      setLLMConfig(configData);
      setAnalysis(lastAnalysis);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleResumeUploadComplete = async () => {
    await loadData();
    setShowResumeUpload(false);
  };

  const handleResumeDelete = async () => {
    try {
      await storage.deleteResume();
      setResume(null);
      setAnalysis(null);
    } catch (err) {
      console.error('Error deleting resume:', err);
    }
  };

  const handleCheckFit = async () => {
    if (!resume || !llmConfig) return;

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
  if (!resume && !showResumeUpload) {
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

      {/* Resume Section */}
      {resume && !showResumeUpload ? (
        <ResumeStatus
          resume={resume}
          onUpdate={() => setShowResumeUpload(true)}
          onDelete={handleResumeDelete}
        />
      ) : (
        <ResumeUpload onUploadComplete={handleResumeUploadComplete} />
      )}

      {/* Check Fit Button */}
      {resume && llmConfig && (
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
    </div>
  );
};

export default App;
