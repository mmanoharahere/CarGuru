import { useState, useRef, useEffect } from 'react';
import { Bell, X, CheckCheck, TrendingDown, Star, Car } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../utils/formatters';

const TYPE_ICON = {
  price_drop: TrendingDown,
  new: Car,
  bookmark: Star,
  info: Bell,
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const notifications = useStore((s) => s.notifications);
  const unreadCount = useStore((s) => s.unreadCount);
  const markAllRead = useStore((s) => s.markAllRead);

  useEffect(() => {
    function handle(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => { setOpen((o) => !o); if (!open) markAllRead(); }}
        className="relative btn-ghost p-2 rounded-xl"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 card shadow-xl z-50 overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-sm">Notifications</h3>
            <button onClick={() => setOpen(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <X size={14} />
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">
              <Bell size={28} className="mx-auto mb-2 opacity-30" />
              No notifications yet
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
              {notifications.map((n) => {
                const Icon = TYPE_ICON[n.type] || Bell;
                return (
                  <div key={n.id} className={cn('px-4 py-3 flex gap-3 text-sm', !n.read && 'bg-blue-50/50 dark:bg-blue-950/20')}>
                    <div className="mt-0.5 shrink-0">
                      <Icon size={14} className="text-blue-500" />
                    </div>
                    <span className="text-gray-700 dark:text-gray-300">{n.message}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
