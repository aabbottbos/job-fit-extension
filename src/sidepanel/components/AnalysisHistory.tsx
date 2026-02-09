import React, { useState } from 'react';
import { JobAnalysis } from '../../types';

interface AnalysisHistoryProps {
  history: JobAnalysis[];
  onSelectAnalysis: (analysis: JobAnalysis) => void;
  onDeleteAnalysis: (analysisId: string) => void;
  onClearHistory: () => void;
}

const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({
  history,
  onSelectAnalysis,
  onDeleteAnalysis,
  onClearHistory
}) => {
  const [expandedAnalysisId, setExpandedAnalysisId] = useState<string | null>(null);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return `Today at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  const getRecommendationStyle = (recommendation: string) => {
    switch (recommendation) {
      case 'apply':
        return { backgroundColor: '#d1fae5', color: '#065f46', border: '1px solid #10b981' };
      case 'upskill':
        return { backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #fbbf24' };
      case 'look-elsewhere':
        return { backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb' };
    }
  };

  const toggleExpanded = (analysisId: string) => {
    setExpandedAnalysisId(expandedAnalysisId === analysisId ? null : analysisId);
  };

  if (history.length === 0) {
    return (
      <div className="card">
        <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>Analysis History</h2>
        <p style={{ color: '#6b7280', fontSize: '14px', textAlign: 'center', margin: '20px 0' }}>
          No analysis history yet. Check your fit against job postings to build your history!
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '18px', margin: 0 }}>
          Analysis History
          <span style={{ fontSize: '14px', color: '#6b7280', fontWeight: 'normal', marginLeft: '8px' }}>
            ({history.length})
          </span>
        </h2>
        {history.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Are you sure you want to clear all analysis history?')) {
                onClearHistory();
              }
            }}
            style={{
              padding: '6px 12px',
              fontSize: '13px',
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              border: '1px solid #fca5a5',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Clear All
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '500px', overflowY: 'auto' }}>
        {history.map((analysis) => {
          const isExpanded = expandedAnalysisId === analysis.id;
          const recommendationStyle = getRecommendationStyle(analysis.recommendation);

          return (
            <div
              key={analysis.id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '12px',
                backgroundColor: 'white'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <h3 style={{ fontSize: '15px', margin: 0, fontWeight: 600 }}>
                      {analysis.jobTitle || 'Untitled Job'}
                    </h3>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontWeight: 600,
                        ...recommendationStyle
                      }}
                    >
                      {analysis.recommendation.toUpperCase()}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>
                    Fit Score: <strong style={{ color: analysis.fitScore >= 7 ? '#10b981' : analysis.fitScore >= 5 ? '#f59e0b' : '#ef4444' }}>
                      {analysis.fitScore}/10
                    </strong>
                  </div>

                  <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '4px' }}>
                    Resume: {analysis.resumeName}
                  </div>

                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                    {formatDate(analysis.analyzedAt)}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
                  <button
                    className="button button-secondary"
                    onClick={() => onSelectAnalysis(analysis)}
                    style={{ padding: '6px 12px', fontSize: '13px' }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => toggleExpanded(analysis.id)}
                    style={{
                      padding: '6px 8px',
                      fontSize: '13px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      backgroundColor: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    {isExpanded ? '▲' : '▼'}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e5e7eb' }}>
                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                      Job URL:
                    </p>
                    <a
                      href={analysis.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: '12px',
                        color: '#3b82f6',
                        textDecoration: 'none',
                        wordBreak: 'break-all'
                      }}
                    >
                      {analysis.jobUrl}
                    </a>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                      Strengths:
                    </p>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12px', color: '#6b7280' }}>
                      {analysis.strengths.map((strength, i) => (
                        <li key={i} style={{ marginBottom: '4px' }}>{strength}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                      Critical Gaps:
                    </p>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12px', color: '#6b7280' }}>
                      {analysis.criticalGaps.map((gap, i) => (
                        <li key={i} style={{ marginBottom: '4px' }}>{gap}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                      Reality Check:
                    </p>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0, whiteSpace: 'pre-wrap' }}>
                      {analysis.realityCheck}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this analysis?')) {
                          onDeleteAnalysis(analysis.id);
                        }
                      }}
                      style={{
                        padding: '6px 12px',
                        fontSize: '13px',
                        backgroundColor: '#fee2e2',
                        color: '#991b1b',
                        border: '1px solid #fca5a5',
                        borderRadius: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnalysisHistory;
