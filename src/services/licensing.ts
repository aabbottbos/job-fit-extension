/**
 * Licensing Service
 * Manages license checking and usage tracking for the extension
 */

const STORAGE_KEYS = {
  LICENSED: 'licensed',
  ANALYSIS_COUNT: 'analysisCount',
  FIRST_USE_DATE: 'firstUseDate'
} as const;

export const FREE_ANALYSIS_LIMIT = 5;

export interface LicenseStatus {
  isLicensed: boolean;
  analysisCount: number;
  remainingFreeAnalyses: number;
  canAnalyze: boolean;
  reason?: string;
}

/**
 * Check the current license status
 */
export async function checkLicenseStatus(): Promise<LicenseStatus> {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.LICENSED,
    STORAGE_KEYS.ANALYSIS_COUNT,
    STORAGE_KEYS.FIRST_USE_DATE
  ]);

  const isLicensed = result[STORAGE_KEYS.LICENSED] || false;
  const analysisCount = result[STORAGE_KEYS.ANALYSIS_COUNT] || 0;
  const remainingFreeAnalyses = Math.max(0, FREE_ANALYSIS_LIMIT - analysisCount);

  // If licensed, always allow
  if (isLicensed) {
    return {
      isLicensed: true,
      analysisCount,
      remainingFreeAnalyses: 0,
      canAnalyze: true
    };
  }

  // If not licensed, check if under free limit
  if (analysisCount < FREE_ANALYSIS_LIMIT) {
    return {
      isLicensed: false,
      analysisCount,
      remainingFreeAnalyses,
      canAnalyze: true
    };
  }

  // Free limit exceeded
  return {
    isLicensed: false,
    analysisCount,
    remainingFreeAnalyses: 0,
    canAnalyze: false,
    reason: `You've used your ${FREE_ANALYSIS_LIMIT} free analyses. Upgrade to unlock unlimited analyses.`
  };
}

/**
 * Increment the analysis count (call after each successful analysis)
 */
export async function incrementAnalysisCount(): Promise<void> {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.ANALYSIS_COUNT,
    STORAGE_KEYS.FIRST_USE_DATE
  ]);

  const analysisCount = (result[STORAGE_KEYS.ANALYSIS_COUNT] || 0) + 1;
  const firstUseDate = result[STORAGE_KEYS.FIRST_USE_DATE] || Date.now();

  await chrome.storage.local.set({
    [STORAGE_KEYS.ANALYSIS_COUNT]: analysisCount,
    [STORAGE_KEYS.FIRST_USE_DATE]: firstUseDate
  });
}

/**
 * Set the license status (call after successful purchase)
 */
export async function setLicensed(licensed: boolean): Promise<void> {
  await chrome.storage.local.set({
    [STORAGE_KEYS.LICENSED]: licensed
  });
}

/**
 * Check if the user has a valid license
 */
export async function isLicensed(): Promise<boolean> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.LICENSED);
  return result[STORAGE_KEYS.LICENSED] || false;
}

/**
 * Get the current analysis count
 */
export async function getAnalysisCount(): Promise<number> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.ANALYSIS_COUNT);
  return result[STORAGE_KEYS.ANALYSIS_COUNT] || 0;
}

/**
 * Reset all license data (for testing/debugging only)
 */
export async function resetLicenseData(): Promise<void> {
  await chrome.storage.local.remove([
    STORAGE_KEYS.LICENSED,
    STORAGE_KEYS.ANALYSIS_COUNT,
    STORAGE_KEYS.FIRST_USE_DATE
  ]);
}

/**
 * Trigger the Chrome Web Store payment flow
 * Note: This is a placeholder - actual implementation depends on Chrome Web Store API
 */
export async function initiatePurchase(): Promise<boolean> {
  try {
    // In a real implementation, this would use Chrome's payment API
    // For now, we'll open the Chrome Web Store page
    const extensionId = chrome.runtime.id;
    const storeUrl = `https://chrome.google.com/webstore/detail/${extensionId}`;

    // Open the store page in a new tab
    await chrome.tabs.create({ url: storeUrl });

    // Note: In production, you would implement one of these approaches:
    // 1. Chrome Web Store Payments API (if available)
    // 2. External payment processor (Stripe, etc.) with license key validation
    // 3. Server-side license verification

    return false; // Return true when payment is confirmed
  } catch (error) {
    console.error('Error initiating purchase:', error);
    return false;
  }
}
