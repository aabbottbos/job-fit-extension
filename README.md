# JobFit - AI-Powered Job Fit Analyzer

A Chrome extension that provides brutally honest, AI-powered analysis of how well you fit job descriptions. Get realistic assessments of your interview chances and competitive position.

## Features

- 🎯 **Instant Job Fit Analysis** - Analyze any job posting with a single click or keyboard shortcut
- 🤖 **Multiple AI Providers** - Support for OpenAI, Anthropic Claude, Google Gemini, and OpenRouter
- 📊 **Detailed Scoring** - Get percentage fit scores and comprehensive breakdowns
- 💪 **Strengths & Gaps** - See exactly what you match and what you're missing
- 📝 **Export Results** - Copy to clipboard or download as text/markdown
- 🔒 **Privacy First** - All data stored locally, API keys never leave your browser
- ⚡ **Smart Detection** - Automatically detects job descriptions on any website
- ⌨️ **Keyboard Shortcut** - Quick analysis with Ctrl+Shift+F (Cmd+Shift+F on Mac)

## Installation

### From Source (Development)

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Add icons** (required before loading)
   - Place icon files in `public/icons/`:
     - `icon16.png` (16x16)
     - `icon48.png` (48x48)
     - `icon128.png` (128x128)

5. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

## Setup

### 1. Configure AI Provider

Before using JobFit, you need to configure an AI provider:

1. Click the extension icon and select "Configure AI Settings" or right-click the extension icon → Options
2. Choose your preferred AI provider:
   - **OpenAI** - Requires OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
   - **Anthropic** - Requires Anthropic API key ([Get one here](https://console.anthropic.com/))
   - **Google** - Requires Google AI API key ([Get one here](https://makersuite.google.com/app/apikey))
   - **OpenRouter** - Requires OpenRouter API key ([Get one here](https://openrouter.ai/keys))
3. Select your preferred model
4. Enter your API key
5. Click "Test Connection" to verify
6. Click "Save Settings"

### 2. Upload Your Resume

1. Click the extension icon to open the side panel
2. Click "Upload Resume to Get Started"
3. Select your resume file (PDF, DOC, DOCX, or TXT)
4. Wait for the upload to complete

## Usage

### Analyzing a Job

There are three ways to analyze a job posting:

#### Method 1: Auto-Detection (Recommended)
1. Navigate to any job posting page
2. Open the side panel (click extension icon)
3. Click "Check My Fit"
4. The extension will automatically detect and analyze the job description

#### Method 2: Manual Selection
1. Navigate to any job posting page
2. Manually select/highlight the job description text
3. Open the side panel (click extension icon)
4. Click "Check My Fit"

#### Method 3: Keyboard Shortcut
1. Navigate to any job posting page
2. Press `Ctrl+Shift+F` (Windows/Linux) or `Cmd+Shift+F` (Mac)
3. The side panel will open and analysis will start automatically

### Understanding Results

The analysis provides:

- **Overall Fit Score** (0-100%) - How well you match the position
- **Strengths Alignment** - Your qualifications that match requirements
- **Critical Gaps** - Missing requirements or mismatches
- **Reality Check** - Honest assessment of your interview chances
- **Recommendation** - One of three directives:
  - **APPLY** - You're a strong match, go for it
  - **UPSKILL FIRST** - Close, but address key gaps first
  - **LOOK ELSEWHERE** - Significant mismatch, focus on better-fit roles

### Exporting Results

After analysis, you can export results:

- **Copy to Clipboard** - Quick copy for pasting elsewhere
- **Download TXT** - Plain text file
- **Download MD** - Markdown formatted file

## Supported Job Sites

JobFit works on any website with job postings, including:

- LinkedIn
- Indeed
- Glassdoor
- Company career pages
- Remote job boards (We Work Remotely, Remote.co, etc.)
- Tech job boards (Stack Overflow Jobs, AngelList, etc.)
- Any other website with job descriptions

## Development

### Project Structure

```
job-fit-extension/
├── manifest.json          # Extension configuration
├── src/
│   ├── sidepanel/        # Side panel UI (React)
│   │   ├── App.tsx       # Main app component
│   │   ├── components/   # UI components
│   │   └── styles.css    # Styles
│   ├── settings/         # Settings page (React)
│   │   ├── Settings.tsx  # Settings component
│   │   └── styles.css    # Styles
│   ├── content/          # Content scripts
│   │   └── jobDetector.ts # Job detection logic
│   ├── background/       # Service worker
│   │   └── service-worker.ts
│   ├── services/         # Core services
│   │   ├── storage.ts    # Chrome storage wrapper
│   │   └── llm/          # LLM client implementations
│   ├── utils/            # Utility functions
│   │   ├── parser.ts     # Document parsing
│   │   ├── prompts.ts    # AI prompts
│   │   └── export.ts     # Export utilities
│   └── types/            # TypeScript types
└── public/
    └── icons/            # Extension icons
```

### Build Commands

```bash
# Development build with watch mode
npm run dev

# Production build
npm run build

# Preview build
npm run preview
```

### Tech Stack

- **Frontend**: React + TypeScript
- **Build Tool**: Vite
- **PDF Parsing**: pdf.js
- **DOC Parsing**: mammoth.js
- **Storage**: chrome.storage.local
- **APIs**: Direct HTTPS calls to LLM providers

## Privacy & Security

- ✅ All data stored locally in your browser
- ✅ API keys stored in chrome.storage.local (not synced)
- ✅ No data sent to any servers except your chosen AI provider
- ✅ Resume content never leaves your device except for analysis
- ✅ No tracking or analytics
- ✅ Open source - audit the code yourself

## Troubleshooting

### "Could not detect job description"
- Try manually selecting the job description text
- Make sure you're on a page with an actual job posting
- Some sites may have unusual layouts - manual selection always works

### "LLM not configured"
- Open settings and configure your AI provider
- Make sure you've saved your settings
- Test your connection to verify API key

### "No resume uploaded"
- Open the side panel and upload your resume
- Supported formats: PDF, DOC, DOCX, TXT
- Make sure the file is not corrupted

### API Errors
- Verify your API key is correct
- Check you have credits/quota remaining
- Some providers have rate limits - wait and retry

### Extension not appearing
- Make sure you've built the extension (`npm run build`)
- Check icons are present in `public/icons/`
- Try removing and re-loading the extension
- Check Chrome's extension error console for details

## API Costs

JobFit makes one API call per job analysis. Typical costs:

- **OpenAI GPT-4**: ~$0.02-0.05 per analysis
- **Claude 3.5 Sonnet**: ~$0.01-0.03 per analysis
- **Gemini Pro**: ~$0.001-0.005 per analysis
- **OpenRouter**: Varies by model selected

Costs depend on resume length, job description length, and model chosen.

## Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Disclaimer

This extension provides AI-generated career advice. While designed to be helpful and honest, it should not be your only source of career guidance. Consider:

- AI can make mistakes or misinterpret information
- Job market conditions vary by location and industry
- Personal circumstances matter beyond resume matching
- Human judgment and career counselors provide valuable perspectives

Use JobFit as one tool in your job search toolkit.

## Support

Found a bug? Have a feature request?

- Open an issue on GitHub
- Check existing issues first
- Provide details: browser version, steps to reproduce, screenshots

## Acknowledgments

Built with:
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [PDF.js](https://mozilla.github.io/pdf.js/)
- [Mammoth.js](https://www.npmjs.com/package/mammoth)

---

**Happy job hunting! May your fit scores be high and your interviews plentiful.** 🎯
