import React from 'react';
import { initiatePurchase } from '../../services/licensing';

interface LicenseBannerProps {
  remainingFreeAnalyses: number;
}

const LicenseBanner: React.FC<LicenseBannerProps> = ({ remainingFreeAnalyses }) => {
  const [isPurchasing, setIsPurchasing] = React.useState(false);

  const handleUpgrade = async () => {
    setIsPurchasing(true);
    try {
      await initiatePurchase();
    } catch (error) {
      console.error('Purchase error:', error);
    } finally {
      setIsPurchasing(false);
    }
  };

  // Don't show if more than 3 analyses remaining
  if (remainingFreeAnalyses > 3) {
    return null;
  }

  const isUrgent = remainingFreeAnalyses <= 1;

  return (
    <div className="card" style={{
      backgroundColor: isUrgent ? '#fef3c7' : '#f0f9ff',
      border: `1px solid ${isUrgent ? '#fbbf24' : '#93c5fd'}`,
      padding: '12px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '14px', color: isUrgent ? '#92400e' : '#1e40af', fontWeight: 600 }}>
            {remainingFreeAnalyses === 0
              ? '⚠️ Free analyses used'
              : `${remainingFreeAnalyses} free ${remainingFreeAnalyses === 1 ? 'analysis' : 'analyses'} remaining`
            }
          </div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
            Upgrade for unlimited analyses - $39 one-time
          </div>
        </div>
        <button
          className="button button-primary"
          onClick={handleUpgrade}
          disabled={isPurchasing}
          style={{
            padding: '8px 16px',
            fontSize: '13px',
            whiteSpace: 'nowrap'
          }}
        >
          {isPurchasing ? 'Opening...' : 'Upgrade'}
        </button>
      </div>
    </div>
  );
};

export default LicenseBanner;
