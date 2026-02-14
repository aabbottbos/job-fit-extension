import React, { useState, useEffect } from 'react';
import { LLMProvider, LLMConfig, LLM_MODELS } from '../types';
import { storage } from '../services/storage';
import { createLLMClient } from '../services/llm';
import { checkLicenseStatus, setLicensed, initiatePurchase, LicenseStatus, FREE_ANALYSIS_LIMIT } from '../services/licensing';

const Settings: React.FC = () => {
  const [provider, setProvider] = useState<LLMProvider>('openai');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus | null>(null);

  useEffect(() => {
    loadSettings();
    loadLicenseStatus();
  }, []);

  const loadLicenseStatus = async () => {
    try {
      const status = await checkLicenseStatus();
      setLicenseStatus(status);
    } catch (error) {
      console.error('Error loading license status:', error);
    }
  };

  useEffect(() => {
    // Set default model when provider changes
    const models = LLM_MODELS[provider];
    if (models.length > 0) {
      setModel(models[0].id);
    }
  }, [provider]);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const config = await storage.getLLMConfig();
      if (config) {
        setProvider(config.provider);
        setApiKey(config.apiKey);
        setModel(config.model);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!apiKey.trim()) {
      setMessage({ type: 'error', text: 'Please enter an API key' });
      return;
    }

    if (!model) {
      setMessage({ type: 'error', text: 'Please select a model' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const config: LLMConfig = {
        provider,
        apiKey: apiKey.trim(),
        model
      };

      await storage.setLLMConfig(config);
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setMessage({ type: 'error', text: 'Please enter an API key first' });
      return;
    }

    setIsTesting(true);
    setMessage(null);

    try {
      const client = createLLMClient(provider, apiKey.trim(), model);
      const isValid = await client.testConnection();

      if (isValid) {
        setMessage({ type: 'success', text: 'Connection successful! API key is valid.' });
      } else {
        setMessage({ type: 'error', text: 'Connection failed. Please check your API key.' });
      }
    } catch (error) {
      console.error('Error testing connection:', error);
      setMessage({ type: 'error', text: 'Connection test failed. Please check your API key.' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleUpgrade = async () => {
    try {
      await initiatePurchase();
    } catch (error) {
      console.error('Error initiating purchase:', error);
      setMessage({ type: 'error', text: 'Failed to open purchase page' });
    }
  };

  const handleManualUnlock = async () => {
    // This is for testing purposes only
    const confirmUnlock = confirm('Are you sure you want to manually unlock the extension? This is for testing purposes only.');
    if (!confirmUnlock) return;

    try {
      await setLicensed(true);
      await loadLicenseStatus();
      setMessage({ type: 'success', text: 'Extension unlocked successfully!' });
    } catch (error) {
      console.error('Error unlocking:', error);
      setMessage({ type: 'error', text: 'Failed to unlock extension' });
    }
  };

  const availableModels = LLM_MODELS[provider];

  return (
    <div className="settings-container">
      <h1>JobFit Settings</h1>
      <p className="subtitle">Configure your AI provider to analyze job descriptions</p>

      {/* License Status Section */}
      {licenseStatus && (
        <div style={{
          backgroundColor: licenseStatus.isLicensed ? '#f0fdf4' : '#fef3c7',
          border: `2px solid ${licenseStatus.isLicensed ? '#86efac' : '#fbbf24'}`,
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>
              {licenseStatus.isLicensed ? '✓ Pro Version' : '⚠️ Free Trial'}
            </h2>
            {!licenseStatus.isLicensed && (
              <button
                className="button button-primary"
                onClick={handleUpgrade}
                style={{ padding: '8px 16px', fontSize: '14px' }}
              >
                Upgrade Now
              </button>
            )}
          </div>
          {licenseStatus.isLicensed ? (
            <p style={{ margin: 0, fontSize: '14px', color: '#166534' }}>
              You have unlimited job analyses. Thank you for your support!
            </p>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: '14px', color: '#92400e', marginBottom: '8px' }}>
                <strong>
                  {licenseStatus.remainingFreeAnalyses} of {FREE_ANALYSIS_LIMIT} free analyses remaining
                </strong>
              </p>
              <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>
                Upgrade to JobFit Pro for unlimited analyses - $39 one-time payment
              </p>
              {/* Manual unlock for testing - always show in dev builds */}
              <button
                onClick={handleManualUnlock}
                style={{
                  marginTop: '8px',
                  fontSize: '12px',
                  padding: '4px 8px',
                  backgroundColor: '#9ca3af',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                [Dev] Manual Unlock
              </button>
            </>
          )}
        </div>
      )}

      <div className="form-group">
        <label className="label" htmlFor="provider">
          LLM Provider
        </label>
        <select
          id="provider"
          className="select"
          value={provider}
          onChange={(e) => setProvider(e.target.value as LLMProvider)}
          disabled={isLoading}
        >
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic (Claude)</option>
          <option value="google">Google (Gemini)</option>
          <option value="openrouter">OpenRouter</option>
        </select>
      </div>

      <div className="form-group">
        <label className="label" htmlFor="model">
          Model
        </label>
        <select
          id="model"
          className="select"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          disabled={isLoading}
        >
          {availableModels.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="label" htmlFor="apiKey">
          API Key
        </label>
        <input
          id="apiKey"
          type="password"
          className="input"
          placeholder="Enter your API key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          disabled={isLoading}
        />
        <p className="helper-text">
          Your API key is stored locally and never leaves your browser.
        </p>
      </div>

      <div className="actions">
        <button
          className="button button-primary"
          onClick={handleSave}
          disabled={isLoading || isTesting}
        >
          {isLoading ? 'Saving...' : 'Save Settings'}
        </button>
        <button
          className="button button-secondary"
          onClick={handleTestConnection}
          disabled={isLoading || isTesting || !apiKey.trim()}
        >
          {isTesting ? 'Testing...' : 'Test Connection'}
        </button>
      </div>

      {message && (
        <div className={`message message-${message.type}`}>
          {message.text}
        </div>
      )}
    </div>
  );
};

export default Settings;
