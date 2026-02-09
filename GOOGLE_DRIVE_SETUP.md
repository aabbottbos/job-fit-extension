# Google Drive Integration Setup Guide

This guide will help you set up Google Drive OAuth authentication for the JobFit extension.

## Prerequisites

- A Google Cloud account
- The extension loaded in Chrome (unpacked)
- The extension ID from chrome://extensions

## Step 1: Get Your Extension ID

1. Open Chrome and navigate to `chrome://extensions`
2. Enable "Developer mode" (toggle in top-right)
3. Load your unpacked extension (the `dist` folder)
4. Copy the **Extension ID** (it looks like: `abcdefghijklmnopqrstuvwxyz123456`)

## Step 2: Configure Google Cloud Console

### Create/Select a Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Note your project name

### Enable Google Drive API

1. In your project, click on "APIs & Services" > "Library"
2. Search for "Google Drive API"
3. Click on it and press "Enable"

### Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Select "External" user type (unless you have Google Workspace)
3. Click "Create"
4. Fill in the required fields:
   - **App name**: JobFit Extension
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click "Save and Continue"
6. On the "Scopes" page, click "Add or Remove Scopes"
7. Add these scopes manually if not found:
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/drive.readonly`
8. Click "Update" and then "Save and Continue"
9. On "Test users" page, add your email address as a test user
10. Click "Save and Continue"

### Create OAuth Client ID

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. For "Application type", select **"Chrome Extension"**
4. Enter a name: "JobFit Extension"
5. For "Item ID", paste your **Extension ID** from Step 1
6. Click "Create"
7. Copy the **Client ID** (it should end with `.apps.googleusercontent.com`)

## Step 3: Update manifest.json

The Client ID has already been set in your manifest.json. If you need to change it:

1. Open `manifest.json`
2. Find the `oauth2` section
3. Replace the `client_id` value with your new Client ID

```json
"oauth2": {
  "client_id": "YOUR_CLIENT_ID.apps.googleusercontent.com",
  "scopes": [
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/drive.readonly"
  ]
}
```

## Step 4: Reload Extension

1. Run `npm run build` to rebuild the extension
2. Go to `chrome://extensions`
3. Click the reload icon on your JobFit extension
4. Test the Google Drive import feature

## Troubleshooting

### "OAuth2 not granted or revoked" Error

**Cause**: User denied permission or OAuth consent screen not configured

**Solution**:
- Make sure you added yourself as a test user in the OAuth consent screen
- Try the import again and click "Allow" when prompted
- Clear any cached tokens: Go to chrome://identity-internals and revoke tokens for your extension

### "invalid_client" Error

**Cause**: Client ID is incorrect or doesn't match

**Solution**:
- Verify the Client ID in manifest.json matches exactly what's in Google Cloud Console
- Make sure there are no extra spaces or characters
- Rebuild and reload the extension after any changes

### "redirect_uri_mismatch" Error

**Cause**: Extension ID in OAuth credentials doesn't match the actual extension ID

**Solution**:
- Get your current extension ID from chrome://extensions
- Go to Google Cloud Console > Credentials
- Edit your OAuth Client ID
- Update the "Item ID" with the correct extension ID
- Reload your extension

### No Popup Appears

**Cause**: Popup blocked or identity API not working

**Solution**:
- Check browser console (F12) for error messages
- Make sure popups are not blocked for the extension
- Try in an incognito window to rule out other extensions interfering

### "Authorization Error" in Console

**Cause**: Scopes mismatch or API not enabled

**Solution**:
- Verify Google Drive API is enabled in Google Cloud Console
- Check that the scopes in manifest.json match the scopes in OAuth consent screen
- Make sure you're using the exact scope URLs:
  - `https://www.googleapis.com/auth/drive.file`
  - `https://www.googleapis.com/auth/drive.readonly`

## Testing the Integration

1. Open the JobFit extension
2. Navigate to the "Resumes" tab
3. Click "Add Resume"
4. Click "Import from Google Drive"
5. You should see a Google sign-in popup
6. Grant the requested permissions
7. You should see a list of your resume files from Google Drive

## Checking Console Logs

Open the browser console (F12) when testing. The enhanced logging will show:
- "Starting Google Drive authentication..."
- "Auth result type:" and "Auth result:"
- "Authentication successful, token obtained"
- Any error messages with details

This information will help identify exactly where the authentication is failing.

## Security Notes

- The extension only requests access to files it creates or opens (drive.file scope)
- Your API credentials are stored locally in your browser
- Never share your OAuth Client Secret (Chrome extensions don't use the secret)
- For production, publish the extension to Chrome Web Store for a permanent extension ID

## Additional Resources

- [Chrome Identity API Documentation](https://developer.chrome.com/docs/extensions/reference/identity/)
- [Google Drive API Documentation](https://developers.google.com/drive/api/guides/about-sdk)
- [OAuth 2.0 for Chrome Extensions](https://developer.chrome.com/docs/extensions/mv3/tut_oauth/)
