import { RefreshCw, Moon, Sun, PanelLeftClose, PanelLeft, GitCompareArrows, Car, Bookmark, Bell as BellAlert, LayoutGrid } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { NotificationBell } from '../ui/NotificationBell';
import { Button } from '../ui/Button';
import { fmt, cn } from '../../utils/formatters';
import { useRefreshListings } from '../../hooks/useListings';
import { useState } from 'react';

const VIEWS = [
  { id: 'overview',   label: 'Overview',   icon: LayoutGrid },
  { id: 'comparison', label: 'Compare',    icon: GitCompareArrows },
  { id: 'shortlist',  label: 'Shortlist',  icon: Bookmark },
  { id: 'alerts',     label: 'Alerts',     icon: BellAlert },
];

export function Header({ totalListings }) {
  const darkMode = useStore((s) => s.darkMode);
  const toggleDarkMode = useStore((s) => s.toggleDarkMode);
  const activeView = useStore((s) => s.activeView);
  const setActiveView = useStore((s) => s.setActiveView);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const lastRefresh = useStore((s) => s.lastRefresh);
  const compareList = useStore((s) => s.compareList);
  const bookmarkIds = useStore((s) => s.bookmarkIds);

  const refresh = useRefreshListings();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setTimeout(() => setRefreshing(false), 800);
  }

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-gray-950/90 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-[1600px] mx-auto px-4">
        <div className="flex items-center gap-3 h-14">
          {/* Sidebar toggle */}
          <button
            onClick={toggleSidebar}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors shrink-0"
            title="Toggle filters"
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2 font-bold text-base shrink-0">
            <Car size={20} className="text-blue-500" />
            <span>CarDeal</span>
            <span className="text-xs font-normal text-gray-400 hidden sm:block">Bay Area</span>
          </div>

          {/* Nav tabs */}
          <nav className="flex items-center gap-0.5 ml-2">
            {VIEWS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveView(id)}
                className={cn(
                  'relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  activeView === id
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                <Icon size={14} />
                <span className="hidden sm:inline">{label}</span>
                {id === 'comparison' && compareList.length > 0 && (
                  <span className="ml-0.5 w-4 h-4 bg-purple-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {compareList.length}
                  </span>
                )}
                {id === 'shortlist' && bookmarkIds.size > 0 && (
                  <span className="ml-0.5 w-4 h-4 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {bookmarkIds.size}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Listing count */}
          {totalListings > 0 && (
            <span className="text-xs text-gray-400 hidden md:block shrink-0">
              {totalListings} listings
            </span>
          )}

          {/* Last refresh */}
          {lastRefresh && (
            <span className="text-xs text-gray-400 hidden lg:block shrink-0">
              Updated {fmt.relativeDate(lastRefresh)}
            </span>
          )}

          {/* Refresh button */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            title="Refresh listings"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-500' : ''} />
          </button>

          {/* Notifications */}
          <NotificationBell />

          {/* Dark mode */}
          <button
            onClick={toggleDarkMode}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            title="Toggle dark mode"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
