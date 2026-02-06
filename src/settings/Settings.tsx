import React, { useState, useEffect } from 'react';
import { LLMProvider, LLMConfig, LLM_MODELS } from '../types';
import { storage } from '../services/storage';
import { createLLMClient } from '../services/llm';

const Settings: React.FC = () => {
  const [provider, setProvider] = useState<LLMProvider>('openai');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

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

  const availableModels = LLM_MODELS[provider];

  return (
    <div className="settings-container">
      <h1>JobFit Settings</h1>
      <p className="subtitle">Configure your AI provider to analyze job descriptions</p>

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
