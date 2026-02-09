// Google Drive integration service
export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: number;
}

export interface GoogleDriveAuth {
  accessToken: string;
  expiresAt: number;
}

const GOOGLE_DRIVE_API = 'https://www.googleapis.com/drive/v3';

class GoogleDriveService {
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;

  /**
   * Authenticate with Google Drive using Chrome Identity API
   */
  async authenticate(): Promise<boolean> {
    try {
      console.log('Starting Google Drive authentication...');

      const result = await chrome.identity.getAuthToken({ interactive: true });
      console.log('Auth result type:', typeof result);
      console.log('Auth result:', result);

      const token = typeof result === 'string' ? result : result?.token;

      if (token) {
        this.accessToken = token;
        // Set expiry to 1 hour from now (Google tokens typically last 1 hour)
        this.tokenExpiry = Date.now() + 3600000;
        console.log('Authentication successful, token obtained');
        return true;
      }

      console.error('No token received from authentication');
      return false;
    } catch (error) {
      console.error('Authentication failed with error:', error);
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
      }
      throw error; // Re-throw to get the actual error message
    }
  }

  /**
   * Sign out and clear authentication
   */
  async signOut(): Promise<void> {
    if (this.accessToken) {
      try {
        await chrome.identity.removeCachedAuthToken({ token: this.accessToken });
        this.accessToken = null;
        this.tokenExpiry = null;
      } catch (error) {
        console.error('Sign out failed:', error);
      }
    }
  }

  /**
   * Check if user is authenticated and token is valid
   */
  async isAuthenticated(): Promise<boolean> {
    if (!this.accessToken || !this.tokenExpiry) {
      // Try to get cached token
      try {
        const result = await chrome.identity.getAuthToken({ interactive: false });
        const token = typeof result === 'string' ? result : result?.token;
        if (token) {
          this.accessToken = token;
          this.tokenExpiry = Date.now() + 3600000;
          return true;
        }
      } catch (error) {
        return false;
      }
      return false;
    }

    // Check if token is expired
    if (Date.now() >= this.tokenExpiry) {
      // Try to refresh token
      return await this.authenticate();
    }

    return true;
  }

  /**
   * Ensure we have a valid token before making API calls
   */
  private async ensureAuthenticated(): Promise<string> {
    const isAuth = await this.isAuthenticated();

    if (!isAuth) {
      const success = await this.authenticate();
      if (!success) {
        throw new Error('Failed to authenticate with Google Drive');
      }
    }

    if (!this.accessToken) {
      throw new Error('No access token available');
    }

    return this.accessToken;
  }

  /**
   * List files in Google Drive (with optional query)
   */
  async listFiles(query?: string): Promise<GoogleDriveFile[]> {
    const token = await this.ensureAuthenticated();

    // Default query for resume files
    const defaultQuery = "mimeType='application/pdf' or mimeType='application/msword' or mimeType='application/vnd.openxmlformats-officedocument.wordprocessingml.document' or mimeType='text/plain'";
    const finalQuery = query || defaultQuery;

    const params = new URLSearchParams({
      q: finalQuery,
      fields: 'files(id,name,mimeType,size)',
      orderBy: 'modifiedTime desc',
      pageSize: '50'
    });

    const response = await fetch(`${GOOGLE_DRIVE_API}/files?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to list files: ${response.statusText}`);
    }

    const data = await response.json();
    return data.files || [];
  }

  /**
   * Download file content from Google Drive
   */
  async downloadFile(fileId: string): Promise<string> {
    const token = await this.ensureAuthenticated();

    // First, get file metadata to check mimeType
    const metaResponse = await fetch(`${GOOGLE_DRIVE_API}/files/${fileId}?fields=mimeType,name`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!metaResponse.ok) {
      throw new Error('Failed to get file metadata');
    }

    const metadata = await metaResponse.json();
    const mimeType = metadata.mimeType;

    // For Google Docs, export as plain text
    if (mimeType === 'application/vnd.google-apps.document') {
      const exportResponse = await fetch(
        `${GOOGLE_DRIVE_API}/files/${fileId}/export?mimeType=text/plain`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!exportResponse.ok) {
        throw new Error('Failed to export Google Doc');
      }

      return await exportResponse.text();
    }

    // For other files, download directly
    const response = await fetch(`${GOOGLE_DRIVE_API}/files/${fileId}?alt=media`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to download file: ${response.statusText}`);
    }

    // Handle different file types
    if (mimeType === 'text/plain') {
      return await response.text();
    } else {
      // For binary files (PDF, DOC), return as base64
      const blob = await response.blob();
      return await this.blobToBase64(blob);
    }
  }

  /**
   * Upload a file to Google Drive
   */
  async uploadFile(fileName: string, content: string, mimeType: string = 'text/plain'): Promise<string> {
    const token = await this.ensureAuthenticated();

    // Create metadata
    const metadata = {
      name: fileName,
      mimeType: mimeType
    };

    // Create multipart request
    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const close_delim = `\r\n--${boundary}--`;

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      `Content-Type: ${mimeType}\r\n\r\n` +
      content +
      close_delim;

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartRequestBody
    });

    if (!response.ok) {
      throw new Error(`Failed to upload file: ${response.statusText}`);
    }

    const data = await response.json();
    return data.id;
  }

  /**
   * Export analysis results to Google Drive as a text file
   */
  async exportAnalysis(analysis: any, jobTitle: string): Promise<string> {
    const fileName = `JobFit-Analysis-${jobTitle.replace(/[^a-z0-9]/gi, '-')}-${Date.now()}.txt`;

    const content = `
JobFit Analysis Report
=====================

Job Title: ${jobTitle}
Job URL: ${analysis.jobUrl}
Analyzed At: ${new Date(analysis.analyzedAt).toLocaleString()}

Fit Score: ${analysis.fitScore}/10
Recommendation: ${analysis.recommendation.toUpperCase()}

Strengths:
${analysis.strengths.map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')}

Critical Gaps:
${analysis.criticalGaps.map((g: string, i: number) => `${i + 1}. ${g}`).join('\n')}

Reality Check:
${analysis.realityCheck}

Full Analysis:
${analysis.fullAnalysis}

---
Generated by JobFit Chrome Extension
`.trim();

    return await this.uploadFile(fileName, content, 'text/plain');
  }

  /**
   * Helper to convert Blob to base64
   */
  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Remove data URL prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

export const googleDriveService = new GoogleDriveService();
