import { storage } from '../services/storage';
import { createLLMClient } from '../services/llm';
import { JOBFIT_SYSTEM_PROMPT, buildAnalysisPrompt, parseAnalysisResponse } from '../utils/prompts';
import { checkLicenseStatus } from '../services/licensing';
import { JobAnalysis } from '../types';

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

// Handle keyboard shortcut
chrome.commands.onCommand.addListener((command) => {
  if (command === 'check-fit') {
    handleCheckFit();
  }
});

// Handle messages from other parts of the extension
chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
  if (message.type === 'ANALYZE_JOB') {
    handleAnalyzeJob(message.payload.tabId);
  } else if (message.type === 'OPEN_SIDE_PANEL') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.sidePanel.open({ tabId: tabs[0].id });
      }
    });
  }

  return true;
});

async function handleCheckFit() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const activeTab = tabs[0];

    if (!activeTab?.id) {
      console.error('No active tab found');
      return;
    }

    // Open side panel
    await chrome.sidePanel.open({ tabId: activeTab.id });

    // Start analysis
    await handleAnalyzeJob(activeTab.id);
  } catch (error) {
    console.error('Error handling check fit:', error);
  }
}

async function ensureContentScriptLoaded(tabId: number): Promise<void> {
  try {
    // First, try to ping the content script
    await chrome.tabs.sendMessage(tabId, { type: 'PING' });
    return; // Content script is already loaded
  } catch (error) {
    // Content script not loaded, check if we can inject it
    try {
      const tab = await chrome.tabs.get(tabId);
      const url = tab.url || '';

      // Check if the URL is restricted (can't inject scripts)
      const restrictedProtocols = ['chrome:', 'chrome-extension:', 'edge:', 'about:', 'data:', 'file:'];
      const isRestricted = url && restrictedProtocols.some(protocol => url.startsWith(protocol));

      if (isRestricted) {
        throw new Error('Cannot analyze this page. Content scripts cannot run on browser internal pages. Please navigate to a job posting website.');
      }

      // Try to inject the content script
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content.js']
      });

      // Wait for the script to initialize
      await new Promise(resolve => setTimeout(resolve, 200));

      // Verify it's now responding
      await chrome.tabs.sendMessage(tabId, { type: 'PING' });
    } catch (injectionError) {
      console.error('Content script injection error:', injectionError);
      throw new Error('Failed to load content script on this page. Please make sure you are on a regular web page (not a browser internal page) and try again.');
    }
  }
}

async function handleAnalyzeJob(tabId: number) {
  try {
    // Notify side panel that analysis has started
    chrome.runtime.sendMessage({ type: 'ANALYSIS_STARTED' });

    // Check license status
    const licenseStatus = await checkLicenseStatus();
    if (!licenseStatus.canAnalyze) {
      throw new Error(licenseStatus.reason || 'You have reached your free analysis limit. Please upgrade to continue.');
    }

    // Check if we have resume and config
    const [activeResume, llmConfig] = await Promise.all([
      storage.getActiveResume(),
      storage.getLLMConfig()
    ]);

    if (!activeResume) {
      throw new Error('No resume selected. Please select a resume first.');
    }

    if (!llmConfig) {
      throw new Error('LLM not configured. Please configure your AI settings first.');
    }

    // Ensure content script is loaded
    await ensureContentScriptLoaded(tabId);

    // Get job description from content script
    const response = await chrome.tabs.sendMessage(tabId, { type: 'DETECT_JOB' });

    if (!response?.job) {
      throw new Error('Could not detect job description on this page. Try selecting the job description text manually.');
    }

    const { job } = response;

    if (!job.description || job.description.length < 100) {
      throw new Error('Job description is too short. Please select the full job description.');
    }

    // Get current tab URL
    const tab = await chrome.tabs.get(tabId);
    const jobUrl = tab.url || '';

    // Create LLM client and generate analysis
    const client = createLLMClient(llmConfig.provider, llmConfig.apiKey, llmConfig.model);

    const prompt = buildAnalysisPrompt(activeResume.content, job.description);
    const llmResponse = await client.generateCompletion(JOBFIT_SYSTEM_PROMPT, prompt);

    // Parse the response
    const parsed = parseAnalysisResponse(llmResponse.content);

    // Create full prompt for storage (system + user prompt)
    const fullPrompt = `SYSTEM PROMPT:\n${JOBFIT_SYSTEM_PROMPT}\n\nUSER PROMPT:\n${prompt}`;

    // Create analysis object
    const analysis: JobAnalysis = {
      id: crypto.randomUUID(),
      resumeId: activeResume.id,
      resumeName: activeResume.name,
      fitScore: parsed.fitScore,
      strengths: parsed.strengths,
      criticalGaps: parsed.criticalGaps,
      realityCheck: parsed.realityCheck,
      recommendation: parsed.recommendation,
      fullAnalysis: llmResponse.content,
      prompt: fullPrompt,
      jobUrl,
      jobTitle: job.title,
      analyzedAt: Date.now()
    };

    // Store the analysis in history
    await storage.addAnalysis(analysis);

    // Notify side panel of completion
    chrome.runtime.sendMessage({
      type: 'ANALYSIS_COMPLETE',
      analysis
    });
  } catch (error) {
    console.error('Error analyzing job:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

    // Notify side panel of error
    chrome.runtime.sendMessage({
      type: 'ANALYSIS_ERROR',
      error: errorMessage
    });
  }
}

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('JobFit extension installed');
});
