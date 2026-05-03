import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DEFAULT_FILTERS = {
  minPrice: 1000,
  maxPrice: 80000,
  minYear: 2005,
  maxYear: 2026,
  maxMileage: 200000,
  vehicleTypes: [],       // empty = all
  fuelTypes: [],          // empty = all
  conditions: [],         // empty = all
  transmission: 'all',
  make: '',
  model: '',
  radius: 50,
  sort: 'deal_score',
};

export const useStore = create(
  persist(
    (set, get) => ({
      // ── Theme ──────────────────────────────────────────────
      darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
      toggleDarkMode: () => {
        const next = !get().darkMode;
        set({ darkMode: next });
        document.documentElement.classList.toggle('dark', next);
      },

      // ── Filters ───────────────────────────────────────────
      filters: { ...DEFAULT_FILTERS },
      setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),
      resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

      // ── Active view ───────────────────────────────────────
      activeView: 'overview', // overview | comparison | shortlist | alerts
      setActiveView: (v) => set({ activeView: v }),

      // ── Selected listing (detail drawer) ──────────────────
      selectedListing: null,
      setSelectedListing: (l) => set({ selectedListing: l }),

      // ── Comparison cart ───────────────────────────────────
      compareList: [],
      addToCompare: (listing) =>
        set((s) => ({
          compareList: s.compareList.find((c) => c.id === listing.id)
            ? s.compareList
            : [...s.compareList, listing].slice(-3),
        })),
      removeFromCompare: (id) =>
        set((s) => ({ compareList: s.compareList.filter((c) => c.id !== id) })),
      clearCompare: () => set({ compareList: [] }),

      // ── Bookmarks (persisted) ─────────────────────────────
      bookmarkIds: new Set(),
      toggleBookmark: (id) =>
        set((s) => {
          const next = new Set(s.bookmarkIds);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return { bookmarkIds: next };
        }),

      // ── Seen listings (for "NEW" badges) ──────────────────
      seenIds: new Set(),
      markSeen: (ids) =>
        set((s) => ({ seenIds: new Set([...s.seenIds, ...ids]) })),

      // ── Notifications ─────────────────────────────────────
      notifications: [],
      unreadCount: 0,
      addNotification: (n) =>
        set((s) => ({
          notifications: [{ ...n, id: Date.now(), read: false }, ...s.notifications].slice(0, 50),
          unreadCount: s.unreadCount + 1,
        })),
      markAllRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        })),

      // ── Last refresh ──────────────────────────────────────
      lastRefresh: null,
      setLastRefresh: (t) => set({ lastRefresh: t }),

      // ── Sidebar ───────────────────────────────────────────
      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    {
      name: 'cardeal-store',
      partialize: (s) => ({
        darkMode: s.darkMode,
        bookmarkIds: [...s.bookmarkIds],
        seenIds: [...s.seenIds],
        notifications: s.notifications,
        unreadCount: s.unreadCount,
        filters: s.filters,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Restore Sets from arrays after hydration
          state.bookmarkIds = new Set(state.bookmarkIds || []);
          state.seenIds = new Set(state.seenIds || []);
          // Apply dark mode on load
          document.documentElement.classList.toggle('dark', state.darkMode);
        }
      },
    }
  )
);
