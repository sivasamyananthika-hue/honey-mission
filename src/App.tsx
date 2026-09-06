import React from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/common/Navbar';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { DemoToolbar } from './components/common/DemoToolbar';
import { LoadingScreen } from './components/loading/LoadingScreen';
import { LandingPage } from './components/landing/LandingPage';
import { BeekeeperDashboard } from './components/beekeeper/BeekeeperDashboard';
import { HiveListPage } from './components/beekeeper/HiveListPage';
import { HarvestFormModal } from './components/beekeeper/HarvestFormModal';
import { BatchListPage } from './components/beekeeper/BatchListPage';
import { BeeBoxRequestPage } from './components/beekeeper/BeeBoxRequestPage';
import { RequestHistoryPage } from './components/beekeeper/RequestHistoryPage';
import { CreateBatchPage } from './components/beekeeper/CreateBatchPage';
import { SupplyChainPage } from './components/beekeeper/SupplyChainPage';
import { BeekeeperProfilePage } from './components/beekeeper/BeekeeperProfilePage';
import { BeekeeperTraceabilityPage } from './components/beekeeper/BeekeeperTraceabilityPage';
import { DistributorDashboard } from './components/distributor/DistributorDashboard';
import { KvicDashboard } from './components/kvic/KvicDashboard';
import { CustomerSection } from './components/customer/CustomerSection';

const AppContent: React.FC = () => {
  const { role, beekeeperTab } = useAppState();

  if (role === 'loading') {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-[#FFFDF7] flex flex-col selection:bg-amber-200 selection:text-amber-950">
      <Navbar />

      <div className="flex-1">
        {/* LANDING PAGE */}
        {role === 'landing' && <LandingPage />}

        {/* BEEKEEPER VIEWS */}
        {role === 'beekeeper' && (
          <>
            {beekeeperTab === 'dashboard' && <BeekeeperDashboard />}
            {beekeeperTab === 'hives' && <HiveListPage />}
            {beekeeperTab === 'create-batch' && <CreateBatchPage />}
            {beekeeperTab === 'harvest' && <HarvestFormModal />}
            {beekeeperTab === 'supply-chain' && <SupplyChainPage />}
            {beekeeperTab === 'batches' && <BatchListPage />}
            {beekeeperTab === 'traceability' && <BeekeeperTraceabilityPage />}
            {beekeeperTab === 'request-box' && <BeeBoxRequestPage />}
            {beekeeperTab === 'requests-history' && <RequestHistoryPage />}
            {beekeeperTab === 'profile' && <BeekeeperProfilePage />}

            {/* Mobile Bottom Navigation for rural beekeepers */}
            <MobileBottomNav />
          </>
        )}

        {/* DISTRIBUTOR (COLLECTION, GROUPING & DISTRIBUTION) */}
        {(role === 'distributor' || role === 'middleman') && <DistributorDashboard />}

        {/* KVIC OFFICER DASHBOARD */}
        {role === 'kvic' && <KvicDashboard />}

        {/* CUSTOMER BOTTLE TRACEABILITY & PURCHASE FLOW */}
        {role === 'customer' && <CustomerSection />}
      </div>

      {/* Presentation Demo Toolbar */}
      <DemoToolbar />
    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <AppStateProvider>
        <AppContent />
      </AppStateProvider>
    </LanguageProvider>
  );
}

export default App;
