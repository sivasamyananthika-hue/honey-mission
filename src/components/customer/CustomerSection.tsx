import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { CustomerQrScannerView } from './CustomerQrScannerView';
import { CustomerBottleTraceabilityPage } from './CustomerBottleTraceabilityPage';

export const CustomerSection: React.FC = () => {
  const { activeBottleId, setActiveBottleId, setRole } = useAppState();

  if (!activeBottleId) {
    return (
      <CustomerQrScannerView
        onBottleDetected={(bottleId) => {
          setActiveBottleId(bottleId);
        }}
        onBackToHome={() => setRole('landing')}
      />
    );
  }

  return (
    <CustomerBottleTraceabilityPage
      bottleId={activeBottleId}
      onScanAnother={() => setActiveBottleId(null)}
      onBack={() => {
        setActiveBottleId(null);
        setRole('landing');
      }}
    />
  );
};

export default CustomerSection;
