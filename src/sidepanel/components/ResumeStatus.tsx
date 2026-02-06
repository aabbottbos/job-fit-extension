import React from 'react';
import { Resume } from '../../types';

interface ResumeStatusProps {
  resume: Resume;
  onUpdate: () => void;
  onDelete: () => void;
}

const ResumeStatus: React.FC<ResumeStatusProps> = ({ resume, onUpdate, onDelete }) => {
  return (
    <div className="card">
      <h3 style={{ marginBottom: '8px', fontSize: '16px', color: '#16a34a' }}>
        ✓ Resume Loaded
      </h3>
      <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
        <p><strong>File:</strong> {resume.fileName}</p>
        <p><strong>Uploaded:</strong> {new Date(resume.uploadDate).toLocaleDateString()}</p>
        <p><strong>Length:</strong> {resume.content.length} characters</p>
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button className="button button-secondary" onClick={onUpdate}>
          Update Resume
        </button>
        <button className="button button-danger" onClick={onDelete}>
          Remove
        </button>
      </div>
    </div>
  );
};

export default ResumeStatus;
