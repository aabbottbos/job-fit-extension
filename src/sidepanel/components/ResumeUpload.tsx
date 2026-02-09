import React, { useState } from 'react';
import { parseDocument } from '../../utils/parser';
import { storage } from '../../services/storage';
import { Resume } from '../../types';
import { googleDriveService, GoogleDriveFile } from '../../services/googleDrive';

interface ResumeUploadProps {
  onUploadComplete: () => void;
  onCancel?: () => void;
}

const ResumeUpload: React.FC<ResumeUploadProps> = ({ onUploadComplete, onCancel }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGoogleDrivePicker, setShowGoogleDrivePicker] = useState(false);
  const [googleDriveFiles, setGoogleDriveFiles] = useState<GoogleDriveFile[]>([]);
  const [isLoadingGoogleDrive, setIsLoadingGoogleDrive] = useState(false);
  const [resumeName, setResumeName] = useState('');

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
        id: crypto.randomUUID(),
        name: resumeName.trim() || file.name.replace(/\.[^/.]+$/, ''),
        content,
        fileName: file.name,
        uploadDate: Date.now(),
        source: 'local'
      };

      await storage.addResume(resume);
      await storage.setActiveResumeId(resume.id);
      onUploadComplete();
    } catch (err) {
      console.error('Error uploading resume:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload resume');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleGoogleDriveClick = async () => {
    setError(null);
    setIsLoadingGoogleDrive(true);

    try {
      console.log('Checking Google Drive authentication...');
      const isAuthenticated = await googleDriveService.isAuthenticated();
      console.log('Is authenticated:', isAuthenticated);

      if (!isAuthenticated) {
        console.log('Not authenticated, starting authentication flow...');
        const success = await googleDriveService.authenticate();
        console.log('Authentication result:', success);

        if (!success) {
          throw new Error('Failed to authenticate with Google Drive. Please check your OAuth configuration.');
        }
      }

      console.log('Fetching files from Google Drive...');
      const files = await googleDriveService.listFiles();
      console.log('Files retrieved:', files.length);

      setGoogleDriveFiles(files);
      setShowGoogleDrivePicker(true);
    } catch (err) {
      console.error('Error accessing Google Drive:', err);

      let errorMessage = 'Failed to access Google Drive';

      if (err instanceof Error) {
        errorMessage = err.message;

        // Provide helpful error messages for common issues
        if (err.message.includes('OAuth2 not granted or revoked')) {
          errorMessage = 'Google Drive access was denied. Please grant permission when prompted.';
        } else if (err.message.includes('invalid_client')) {
          errorMessage = 'OAuth configuration error. Please check that the Client ID in manifest.json is correct.';
        } else if (err.message.includes('redirect_uri_mismatch')) {
          errorMessage = 'OAuth redirect URI mismatch. Make sure your extension ID is added to the OAuth credentials in Google Cloud Console.';
        }
      }

      setError(errorMessage);
    } finally {
      setIsLoadingGoogleDrive(false);
    }
  };

  const handleGoogleDriveFileSelect = async (file: GoogleDriveFile) => {
    setIsUploading(true);
    setError(null);
    setShowGoogleDrivePicker(false);

    try {
      let content = await googleDriveService.downloadFile(file.id);

      // If content is base64 (for binary files like PDF), parse it
      if (file.mimeType === 'application/pdf' || file.mimeType.includes('word')) {
        // For binary files, we need to convert base64 to text using the parser
        // Create a temporary file-like object
        const binaryString = atob(content);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: file.mimeType });
        const tempFile = new File([blob], file.name, { type: file.mimeType });
        content = await parseDocument(tempFile);
      }

      if (!content || content.trim().length === 0) {
        throw new Error('The document appears to be empty');
      }

      const resume: Resume = {
        id: crypto.randomUUID(),
        name: resumeName.trim() || file.name.replace(/\.[^/.]+$/, ''),
        content,
        fileName: file.name,
        uploadDate: Date.now(),
        source: 'google-drive',
        googleDriveFileId: file.id
      };

      await storage.addResume(resume);
      await storage.setActiveResumeId(resume.id);
      onUploadComplete();
    } catch (err) {
      console.error('Error importing from Google Drive:', err);
      setError(err instanceof Error ? err.message : 'Failed to import from Google Drive');
      setShowGoogleDrivePicker(true);
    } finally {
      setIsUploading(false);
    }
  };

  if (showGoogleDrivePicker) {
    return (
      <div className="card">
        <h2 style={{ marginBottom: '12px', fontSize: '18px' }}>Select Resume from Google Drive</h2>

        {googleDriveFiles.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: '14px', textAlign: 'center', margin: '20px 0' }}>
            No resume files found in your Google Drive.
          </p>
        ) : (
          <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '12px' }}>
            {googleDriveFiles.map((file) => (
              <div
                key={file.id}
                onClick={() => handleGoogleDriveFileSelect(file)}
                style={{
                  padding: '12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.borderColor = '#3b82f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
                  {file.name}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                  {file.size ? `${(file.size / 1024).toFixed(1)} KB` : 'Unknown size'}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          className="button button-secondary"
          onClick={() => setShowGoogleDrivePicker(false)}
          style={{ width: '100%' }}
        >
          Back
        </button>

        {error && (
          <div className="error" style={{ marginTop: '12px' }}>
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '18px', margin: 0 }}>Upload Resume</h2>
        {onCancel && (
          <button
            onClick={onCancel}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: '#6b7280',
              padding: '0 4px'
            }}
          >
            ×
          </button>
        )}
      </div>

      <p style={{ marginBottom: '16px', color: '#6b7280', fontSize: '14px' }}>
        Upload your resume or import from Google Drive. Supported formats: PDF, DOC, DOCX, TXT
      </p>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
          Resume Name (optional)
        </label>
        <input
          type="text"
          placeholder="e.g., Software Engineer Resume, Marketing Resume"
          value={resumeName}
          onChange={(e) => setResumeName(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #e5e7eb',
            borderRadius: '6px',
            fontSize: '14px'
          }}
        />
        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
          Leave empty to use filename
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <label htmlFor="resume-upload" className="button button-primary" style={{ flex: 1, textAlign: 'center', cursor: 'pointer' }}>
          {isUploading ? (
            <>
              <span className="spinner" style={{ marginRight: '8px' }}></span>
              Uploading...
            </>
          ) : (
            'Upload from Computer'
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

        <button
          className="button button-secondary"
          onClick={handleGoogleDriveClick}
          disabled={isUploading || isLoadingGoogleDrive}
          style={{ flex: 1 }}
        >
          {isLoadingGoogleDrive ? (
            <>
              <span className="spinner" style={{ marginRight: '8px' }}></span>
              Loading...
            </>
          ) : (
            'Import from Google Drive'
          )}
        </button>
      </div>

      {error && (
        <div className="error" style={{ marginTop: '12px' }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;
