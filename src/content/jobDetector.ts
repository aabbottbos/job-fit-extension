import { DetectedJob } from '../types';

// Keywords that indicate a job description
const JOB_KEYWORDS = [
  'responsibilities',
  'qualifications',
  'requirements',
  'experience',
  'skills',
  'duties',
  'position',
  'role',
  'candidate',
  'about you',
  'what you\'ll do',
  'what we\'re looking for',
  'minimum qualifications',
  'preferred qualifications',
  'required skills',
  'benefits',
  'salary',
  'compensation'
];

// Common job board selectors
const JOB_SELECTORS = [
  '[class*="job-description"]',
  '[class*="jobDescription"]',
  '[class*="job_description"]',
  '[id*="job-description"]',
  '[id*="jobDescription"]',
  '[class*="description"]',
  'article',
  'main',
  '[role="main"]'
];

function calculateJobConfidence(text: string): number {
  const lowerText = text.toLowerCase();
  let confidence = 0;

  // Check for job keywords
  const keywordMatches = JOB_KEYWORDS.filter(keyword =>
    lowerText.includes(keyword)
  ).length;

  confidence += (keywordMatches / JOB_KEYWORDS.length) * 60;

  // Check text length (job descriptions are typically 500-5000 chars)
  if (text.length >= 500 && text.length <= 10000) {
    confidence += 20;
  } else if (text.length > 200) {
    confidence += 10;
  }

  // Check for bullet points or lists (common in job descriptions)
  const bulletPoints = (text.match(/[•\-\*]\s/g) || []).length;
  if (bulletPoints > 5) {
    confidence += 10;
  } else if (bulletPoints > 0) {
    confidence += 5;
  }

  // Check for section headers
  const sections = (text.match(/(responsibilities|requirements|qualifications|skills):/gi) || []).length;
  confidence += Math.min(sections * 5, 10);

  return Math.min(confidence, 100);
}

function extractJobTitle(): string | undefined {
  // Try common job title selectors
  const selectors = [
    'h1',
    '[class*="job-title"]',
    '[class*="jobTitle"]',
    '[class*="title"]',
    '[data-automation="job-title"]'
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element?.textContent) {
      const title = element.textContent.trim();
      // Validate it looks like a job title (not too long, not just a company name)
      if (title.length > 5 && title.length < 150) {
        return title;
      }
    }
  }

  return undefined;
}

function detectJobFromSelection(): DetectedJob | null {
  const selection = window.getSelection();
  if (!selection || selection.toString().trim().length < 100) {
    return null;
  }

  const selectedText = selection.toString().trim();
  const confidence = calculateJobConfidence(selectedText);

  if (confidence < 30) {
    return null;
  }

  return {
    description: selectedText,
    title: extractJobTitle(),
    confidence
  };
}

function detectJobFromPage(): DetectedJob | null {
  let bestMatch: { element: Element; text: string; confidence: number } | null = null;

  // Try specific job description selectors first
  for (const selector of JOB_SELECTORS) {
    const elements = document.querySelectorAll(selector);

    for (const element of elements) {
      const text = element.textContent?.trim() || '';

      if (text.length < 200) continue;

      const confidence = calculateJobConfidence(text);

      if (confidence > 40 && (!bestMatch || confidence > bestMatch.confidence)) {
        bestMatch = { element, text, confidence };
      }
    }
  }

  if (!bestMatch) {
    return null;
  }

  return {
    description: bestMatch.text,
    title: extractJobTitle(),
    confidence: bestMatch.confidence
  };
}

export function detectJob(): DetectedJob | null {
  // First, check if there's a text selection
  const selectedJob = detectJobFromSelection();
  if (selectedJob && selectedJob.confidence >= 50) {
    return selectedJob;
  }

  // If no good selection, try to detect from page content
  const pageJob = detectJobFromPage();
  if (pageJob && pageJob.confidence >= 40) {
    return pageJob;
  }

  // If we have a selection but low confidence, still return it
  if (selectedJob) {
    return selectedJob;
  }

  return pageJob;
}

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ status: 'ready' });
  } else if (message.type === 'DETECT_JOB') {
    const job = detectJob();
    sendResponse({ job });
  } else if (message.type === 'GET_SELECTED_TEXT') {
    const selection = window.getSelection();
    sendResponse({ text: selection?.toString().trim() || '' });
  }

  return true; // Keep the message channel open for async response
});
