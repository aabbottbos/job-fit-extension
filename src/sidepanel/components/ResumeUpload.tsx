import React, { useState } from 'react';
import { parseDocument } from '../../utils/parser';
import { storage } from '../../services/storage';
import { Resume } from '../../types';

interface ResumeUploadProps {
  onUploadComplete: () => void;
}

const ResumeUpload: React.FC<ResumeUploadProps> = ({ onUploadComplete }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const content = await parseDocument(file);

      if (!content || content.trim().length === 0) {
        throw new Error('The document appears to be empty');
      }

      const resume: Resume = {
        content,
        fileName: file.name,
        uploadDate: Date.now()
      };

      await storage.setResume(resume);
      onUploadComplete();
    } catch (err) {
      console.error('Error uploading resume:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload resume');
    } finally {
      setIsUploading(false);
      // Reset the input
      event.target.value = '';
    }
  };

  return (
    <div className="card">
      <h2 style={{ marginBottom: '12px', fontSize: '18px' }}>Upload Your Resume</h2>
      <p style={{ marginBottom: '16px', color: '#6b7280', fontSize: '14px' }}>
        Upload your resume to start analyzing job fit. Supported formats: PDF, DOC, DOCX, TXT
      </p>

      <label htmlFor="resume-upload" className="button button-primary" style={{ display: 'inline-block', cursor: 'pointer' }}>
        {isUploading ? (
          <>
            <span className="spinner" style={{ marginRight: '8px' }}></span>
            Uploading...
          </>
        ) : (
          'Choose File'
        )}
      </label>
      <input
        id="resume-upload"
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        onChange={handleFileSelect}
        disabled={isUploading}
        style={{ display: 'none' }}
      />

      {error && (
        <div className="error" style={{ marginTop: '12px' }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;
