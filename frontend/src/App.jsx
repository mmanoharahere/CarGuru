import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Header } from './components/layout/Header';
import { FilterPanel } from './components/layout/FilterPanel';
import { OverviewView } from './components/views/OverviewView';
import { ComparisonView } from './components/views/ComparisonView';
import { ShortlistView } from './components/views/ShortlistView';
import { AlertsView } from './components/views/AlertsView';
import { MarketTrendsPanel } from './components/charts/MarketTrendsPanel';
import { DetailDrawer } from './components/drawer/DetailDrawer';
import { useListings } from './hooks/useListings';

function AppContent() {
  const activeView = useStore((s) => s.activeView);
  const darkMode = useStore((s) => s.darkMode);
  const { listings } = useListings();

  // Apply dark mode class on mount and changes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header totalListings={listings.length} />

      <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 py-4">
        <div className="flex gap-6">
          {/* Sidebar filters */}
          <FilterPanel />

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {activeView === 'overview'   && <OverviewView />}
            {activeView === 'comparison' && <ComparisonView />}
            {activeView === 'shortlist'  && <ShortlistView />}
            {activeView === 'alerts'     && <AlertsView />}

            {/* Market trends panel — shown on overview */}
            {activeView === 'overview' && <MarketTrendsPanel />}
          </div>
        </div>
      </main>

      {/* Detail drawer (portal-like, overlays everything) */}
      <DetailDrawer />
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
