import React, { useState } from 'react';
import { Resume } from '../../types';

interface ResumeManagerProps {
  resumes: Resume[];
  activeResumeId: string | null;
  onSelectResume: (resumeId: string) => void;
  onDeleteResume: (resumeId: string) => void;
  onAddResume: () => void;
}

const ResumeManager: React.FC<ResumeManagerProps> = ({
  resumes,
  activeResumeId,
  onSelectResume,
  onDeleteResume,
  onAddResume
}) => {
  const [expandedResumeId, setExpandedResumeId] = useState<string | null>(null);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatFileSize = (content: string) => {
    const bytes = new Blob([content]).size;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const toggleExpanded = (resumeId: string) => {
    setExpandedResumeId(expandedResumeId === resumeId ? null : resumeId);
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '18px', margin: 0 }}>My Resumes</h2>
        <button
          className="button button-secondary"
          onClick={onAddResume}
          style={{ padding: '6px 12px', fontSize: '14px' }}
        >
          + Add Resume
        </button>
      </div>

      {resumes.length === 0 ? (
        <p style={{ color: '#6b7280', fontSize: '14px', textAlign: 'center', margin: '20px 0' }}>
          No resumes uploaded yet. Add your first resume to get started!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {resumes.map((resume) => {
            const isActive = resume.id === activeResumeId;
            const isExpanded = expandedResumeId === resume.id;

            return (
              <div
                key={resume.id}
                style={{
                  border: isActive ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '12px',
                  backgroundColor: isActive ? '#eff6ff' : 'white'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <h3 style={{ fontSize: '16px', margin: 0, fontWeight: 600 }}>
                        {resume.name}
                      </h3>
                      {isActive && (
                        <span style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          backgroundColor: '#3b82f6',
                          color: 'white',
                          borderRadius: '12px',
                          fontWeight: 600
                        }}>
                          ACTIVE
                        </span>
                      )}
                      {resume.source === 'google-drive' && (
                        <span style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          backgroundColor: '#10b981',
                          color: 'white',
                          borderRadius: '12px'
                        }}>
                          Google Drive
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0' }}>
                      {resume.fileName}
                    </p>

                    <p style={{ fontSize: '12px', color: '#9ca3af', margin: '4px 0' }}>
                      Uploaded: {formatDate(resume.uploadDate)} • {formatFileSize(resume.content)}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
                    {!isActive && (
                      <button
                        className="button button-secondary"
                        onClick={() => onSelectResume(resume.id)}
                        style={{ padding: '6px 12px', fontSize: '13px' }}
                      >
                        Use
                      </button>
                    )}
                    <button
                      onClick={() => toggleExpanded(resume.id)}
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
                    <p style={{ fontSize: '13px', color: '#4b5563', marginBottom: '12px' }}>
                      <strong>Preview:</strong>
                    </p>
                    <div style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      backgroundColor: '#f9fafb',
                      padding: '8px',
                      borderRadius: '4px',
                      maxHeight: '100px',
                      overflow: 'auto',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'monospace'
                    }}>
                      {resume.content.substring(0, 300)}
                      {resume.content.length > 300 && '...'}
                    </div>

                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                      <button
                        className="button"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete "${resume.name}"?`)) {
                            onDeleteResume(resume.id);
                          }
                        }}
                        style={{
                          padding: '6px 12px',
                          fontSize: '13px',
                          backgroundColor: '#fee2e2',
                          color: '#991b1b',
                          border: '1px solid #fca5a5'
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
      )}
    </div>
  );
};

export default ResumeManager;
