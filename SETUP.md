# JobFit Setup Guide

Quick start guide to get JobFit up and running.

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Create Icons

You have two options:

### Option A: Use the Icon Generator (Quick)
1. Open `create-icons.html` in your browser
2. Download all three icons (16x16, 48x48, 128x128)
3. Save them in the `public/icons/` directory

### Option B: Create Custom Icons
1. Create three PNG files with the "JF" logo or your own design:
   - `icon16.png` (16x16 pixels)
   - `icon48.png` (48x48 pixels)
   - `icon128.png` (128x128 pixels)
2. Place them in `public/icons/`

## Step 3: Build the Extension

```bash
npm run build
```

This creates a `dist/` folder with the compiled extension.

## Step 4: Load in Chrome

1. Open Chrome and navigate to: `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top-right corner)
3. Click "Load unpacked"
4. Select the `dist/` folder from this project
5. The JobFit extension should now appear in your extensions list

## Step 5: Configure AI Provider

1. Click the JobFit extension icon in your browser toolbar
2. Click "Configure AI Settings"
3. Choose an AI provider and enter your API key:

### Getting API Keys

**OpenAI (GPT-4, GPT-3.5)**
- Visit: https://platform.openai.com/api-keys
- Sign up or log in
- Click "Create new secret key"
- Copy the key (you won't be able to see it again)

**Anthropic (Claude)**
- Visit: https://console.anthropic.com/
- Sign up or log in
- Go to API Keys section
- Create a new key

**Google (Gemini)**
- Visit: https://makersuite.google.com/app/apikey
- Sign in with Google account
- Create API key

**OpenRouter (Multi-model)**
- Visit: https://openrouter.ai/keys
- Sign up or log in
- Create a new API key

4. Select your preferred model
5. Click "Test Connection" to verify
6. Click "Save Settings"

## Step 6: Upload Your Resume

1. Click the JobFit extension icon to open the side panel
2. Click "Upload Resume to Get Started"
3. Select your resume file:
   - Supported formats: PDF, DOC, DOCX, TXT
   - Any length supported
4. Wait for the upload confirmation

## Step 7: Analyze Your First Job

1. Navigate to any job posting (LinkedIn, Indeed, company website, etc.)
2. Open the JobFit side panel (click the extension icon)
3. Click "Check My Fit" or press `Ctrl+Shift+F` (Windows/Linux) or `Cmd+Shift+F` (Mac)
4. Wait for the analysis (typically 5-15 seconds)
5. Review your fit score and recommendations!

## Development Mode

If you want to make changes and see them live:

```bash
npm run dev
```

This runs Vite in watch mode. After making changes:
1. Rebuild occurs automatically
2. Go to `chrome://extensions/`
3. Click the refresh icon on the JobFit extension
4. Test your changes

## Troubleshooting

### Build fails
- Make sure you ran `npm install` first
- Check that you have Node.js 16+ installed
- Delete `node_modules` and `dist` folders, then reinstall

### Icons missing error
- Make sure all three icon files exist in `public/icons/`
- Names must be exact: `icon16.png`, `icon48.png`, `icon128.png`
- Use the `create-icons.html` tool to generate placeholders

### Extension not loading
- Make sure you built the extension (`npm run build`)
- Load the `dist` folder, not the root project folder
- Check the Chrome extensions page for error messages
- Try removing and re-adding the extension

### API key doesn't work
- Double-check you copied the entire key
- Make sure the key is valid and has credits
- Try the "Test Connection" button in settings
- Check your API provider's console for errors

### Job detection not working
- Try manually selecting the job description text
- Make sure you're on a page with a job posting
- Check that the page has loaded completely

## Next Steps

- Analyze multiple jobs to compare fit scores
- Export results for your records
- Update your resume based on gap analysis
- Use the keyboard shortcut for faster analysis

## Need Help?

- Check the main [README.md](README.md) for full documentation
- Review error messages in the extension's console
- Open an issue on GitHub with details

---

**You're all set! Start analyzing jobs and good luck with your search!** 🎯
