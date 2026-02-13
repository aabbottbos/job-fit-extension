import React from 'react';
import { JobAnalysis } from '../../types';
import { exportAnalysis } from '../../utils/export';
import { googleDriveService } from '../../services/googleDrive';

interface AnalysisResultsProps {
  analysis: JobAnalysis;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ analysis }) => {
  const [copySuccess, setCopySuccess] = React.useState(false);
  const [copyPromptSuccess, setCopyPromptSuccess] = React.useState(false);
  const [isExportingToDrive, setIsExportingToDrive] = React.useState(false);
  const [driveExportSuccess, setDriveExportSuccess] = React.useState(false);
  const [driveExportError, setDriveExportError] = React.useState<string | null>(null);

  const getScoreColor = (score: number): string => {
    if (score >= 70) return 'score-high';
    if (score >= 40) return 'score-medium';
    return 'score-low';
  };

  const getRecommendationColor = (rec: string): string => {
    if (rec === 'apply') return '#16a34a';
    if (rec === 'upskill') return '#d97706';
    return '#dc2626';
  };

  const handleCopy = async () => {
    try {
      await exportAnalysis(analysis, 'clipboard');
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleCopyPrompt = async () => {
    if (!analysis.prompt) {
      console.error('No prompt available to copy');
      return;
    }
    try {
      await navigator.clipboard.writeText(analysis.prompt);
      setCopyPromptSuccess(true);
      setTimeout(() => setCopyPromptSuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy prompt:', err);
    }
  };

  const handleExportToGoogleDrive = async () => {
    setIsExportingToDrive(true);
    setDriveExportError(null);
    setDriveExportSuccess(false);

    try {
      const isAuthenticated = await googleDriveService.isAuthenticated();

      if (!isAuthenticated) {
        const success = await googleDriveService.authenticate();
        if (!success) {
          throw new Error('Failed to authenticate with Google Drive');
        }
      }

      const jobTitle = analysis.jobTitle || 'Untitled-Job';
      await googleDriveService.exportAnalysis(analysis, jobTitle);

      setDriveExportSuccess(true);
      setTimeout(() => setDriveExportSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to export to Google Drive:', err);
      setDriveExportError(err instanceof Error ? err.message : 'Failed to export to Google Drive');
    } finally {
      setIsExportingToDrive(false);
    }
  };

  return (
    <div className="card">
      <h2 style={{ marginBottom: '20px', fontSize: '20px' }}>Job Fit Analysis</h2>

      {/* Fit Score */}
      <div className={`score-circle ${getScoreColor(analysis.fitScore)}`}>
        {analysis.fitScore}%
      </div>

      {/* Recommendation */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
          RECOMMENDATION
        </div>
        <div style={{
          fontSize: '18px',
          fontWeight: 'bold',
          color: getRecommendationColor(analysis.recommendation),
          textTransform: 'uppercase'
        }}>
          {analysis.recommendation.replace('-', ' ')}
        </div>
      </div>

      {/* Strengths */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#16a34a' }}>
          ✓ Strengths Alignment
        </h3>
        <ul style={{ paddingLeft: '20px', margin: 0 }}>
          {analysis.strengths.map((strength, idx) => (
            <li key={idx} style={{ marginBottom: '6px', fontSize: '14px', color: '#374151' }}>
              {strength}
            </li>
          ))}
        </ul>
      </div>

      {/* Critical Gaps */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#dc2626' }}>
          ✗ Critical Gaps
        </h3>
        <ul style={{ paddingLeft: '20px', margin: 0 }}>
          {analysis.criticalGaps.map((gap, idx) => (
            <li key={idx} style={{ marginBottom: '6px', fontSize: '14px', color: '#374151' }}>
              {gap}
            </li>
          ))}
        </ul>
      </div>

      {/* Reality Check */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#374151' }}>
          Reality Check
        </h3>
        <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: '1.6' }}>
          {analysis.realityCheck}
        </p>
      </div>

      {/* Export Options */}
      <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
        <h3 style={{ fontSize: '14px', marginBottom: '12px', color: '#6b7280' }}>
          Export Results
        </h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {analysis.prompt && (
            <button
              className="button button-secondary"
              onClick={handleCopyPrompt}
              style={{ fontSize: '12px', padding: '8px 12px' }}
            >
              {copyPromptSuccess ? '✓ Copied!' : 'Copy Prompt'}
            </button>
          )}
          <button
            className="button button-secondary"
            onClick={handleCopy}
            style={{ fontSize: '12px', padding: '8px 12px' }}
          >
            {copySuccess ? '✓ Copied!' : 'Copy to Clipboard'}
          </button>
          <button
            className="button button-secondary"
            onClick={() => exportAnalysis(analysis, 'text')}
            style={{ fontSize: '12px', padding: '8px 12px' }}
          >
            Download TXT
          </button>
          <button
            className="button button-secondary"
            onClick={() => exportAnalysis(analysis, 'markdown')}
            style={{ fontSize: '12px', padding: '8px 12px' }}
          >
            Download MD
          </button>
          <button
            className="button button-primary"
            onClick={handleExportToGoogleDrive}
            disabled={isExportingToDrive}
            style={{ fontSize: '12px', padding: '8px 12px' }}
          >
            {isExportingToDrive ? (
              <>
                <span className="spinner" style={{ marginRight: '6px' }}></span>
                Exporting...
              </>
            ) : driveExportSuccess ? (
              '✓ Exported to Drive!'
            ) : (
              'Export to Google Drive'
            )}
          </button>
        </div>
        {driveExportError && (
          <div style={{
            marginTop: '8px',
            padding: '8px 12px',
            backgroundColor: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#991b1b'
          }}>
            {driveExportError}
          </div>
        )}
      </div>

      {/* Job Info */}
      <div style={{ marginTop: '16px', fontSize: '12px', color: '#9ca3af' }}>
        <p>Analyzed: {new Date(analysis.analyzedAt).toLocaleString()}</p>
        {analysis.jobTitle && <p>Job: {analysis.jobTitle}</p>}
        <p style={{ wordBreak: 'break-all' }}>URL: {analysis.jobUrl}</p>
      </div>
    </div>
  );
};

export default AnalysisResults;
