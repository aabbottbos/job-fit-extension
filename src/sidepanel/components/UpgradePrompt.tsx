import React from 'react';
import { initiatePurchase, FREE_ANALYSIS_LIMIT } from '../../services/licensing';

interface UpgradePromptProps {
  analysisCount: number;
  remainingFreeAnalyses: number;
}

const UpgradePrompt: React.FC<UpgradePromptProps> = ({ analysisCount }) => {
  const [isPurchasing, setIsPurchasing] = React.useState(false);

  const handleUpgrade = async () => {
    setIsPurchasing(true);
    try {
      await initiatePurchase();
      // Note: In production, you'd wait for payment confirmation
      // and then call setLicensed(true)
    } catch (error) {
      console.error('Purchase error:', error);
      alert('There was an error starting the purchase. Please try again.');
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <div className="card" style={{
      backgroundColor: '#f0f9ff',
      border: '2px solid #3b82f6',
      padding: '24px'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎯</div>
        <h2 style={{ fontSize: '24px', marginBottom: '12px', color: '#1e40af' }}>
          Unlock Unlimited Job Analysis
        </h2>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '24px' }}>
          You've completed {analysisCount} of your {FREE_ANALYSIS_LIMIT} free analyses!
        </p>

        {/* Features List */}
        <div style={{
          textAlign: 'left',
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '24px',
          border: '1px solid #e5e7eb'
        }}>
          <ul style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <li style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ marginRight: '8px', color: '#10b981', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#374151' }}>
                <strong>Unlimited job fit analyses</strong>
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ marginRight: '8px', color: '#10b981', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#374151' }}>
                <strong>Use any AI provider</strong> (OpenAI, Claude, Gemini, OpenRouter)
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ marginRight: '8px', color: '#10b981', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#374151' }}>
                <strong>Export to PDF/Markdown</strong>
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ marginRight: '8px', color: '#10b981', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#374151' }}>
                <strong>Multiple resume profiles</strong>
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ marginRight: '8px', color: '#10b981', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#374151' }}>
                <strong>Analysis history saved</strong>
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ marginRight: '8px', color: '#10b981', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#374151' }}>
                <strong>Privacy-first</strong> - All data stays local
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ marginRight: '8px', color: '#10b981', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px', color: '#374151' }}>
                <strong>One-time payment</strong> - Yours forever
              </span>
            </li>
          </ul>
        </div>

        {/* Price and CTA */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e40af', marginBottom: '4px' }}>
            $39
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            One-time payment • No subscriptions
          </div>
        </div>

        <button
          className="button button-primary"
          onClick={handleUpgrade}
          disabled={isPurchasing}
          style={{
            width: '100%',
            fontSize: '16px',
            padding: '14px',
            backgroundColor: '#3b82f6',
            marginBottom: '12px'
          }}
        >
          {isPurchasing ? 'Opening payment...' : 'Upgrade Now'}
        </button>

        <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
          Secure payment via Chrome Web Store
        </p>
      </div>
    </div>
  );
};

export default UpgradePrompt;
