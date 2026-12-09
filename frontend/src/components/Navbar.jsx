import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, SearchCheck, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [bellOpen, setBellOpen] = useState(false);

  async function fetchNotifications() {
    if (!user) return;
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
    }
  }

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, [user]);

  async function handleNotificationClick(n) {
    setBellOpen(false);
    if (!n.read) {
      await api.patch(`/notifications/${n._id}/read`).catch(() => {});
      fetchNotifications();
    }
    const targetItem = n.matchedItemId || n.itemId;
    if (n.type === 'CLAIM_APPROVED' || n.type === 'CLAIM_SUBMITTED') {
      navigate('/dashboard');
    } else if (targetItem) {
      navigate(`/items/${targetItem}`);
    }
  }

  async function handleMarkAllRead() {
    await api.patch('/notifications/read-all').catch(() => {});
    fetchNotifications();
  }

  const navLinkClass = (path) =>
    `text-sm font-medium transition ${
      location.pathname === path
        ? 'text-black underline decoration-2 underline-offset-8'
        : 'text-black/85 hover:text-black'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white text-black shadow-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className=" relative flex h-9 w-9 items-center justify-center rounded-full ">
            <SearchCheck className="h-7 w-7 absolute left-4  text-black" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Campus Lost &amp; Found
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <Link to="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link to="/browse" className={navLinkClass('/browse')}>
            Search Items
          </Link>
          <Link to="/report" className={navLinkClass('/report')}>
            Report Item
          </Link>
          {user && (
            <Link to="/dashboard" className={navLinkClass('/dashboard')}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBellOpen((prev) => !prev)}
                  className="relative rounded-full p-2 text-black  hover:bg-white/10 hover:text-black"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-black/70 bg-gray-50 px-1 text-[10px] font-bold text-black">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-gray-200  bg-white text-black shadow-xl">
                    <div className="flex items-center justify-between border-b  border-slate-100 px-4 py-3">
                      <span className="text-sm font-semibold text-black">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-xs font-medium text-black hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 divide-y  divide-slate-100 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-center text-xs text-black">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n._id}
                            type="button"
                            onClick={() => handleNotificationClick(n)}
                            className={`block w-full px-4 py-3 text-left text-xs transition hover:bg-white ${
                              n.read
                                ? 'bg-white text-black'
                                : 'bg-white/70 font-medium text-black'
                            }`}
                          >
                            <p>{n.message}</p>
                            <span className="mt-1 block text-[10px] text-black">
                              {new Date(n.createdAt).toLocaleString()}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-black sm:flex">
                {user.role === 'ADMIN' && (
                  <ShieldCheck className="h-3.5 w-3.5 text-black" />
                )}
                <span>{user.name.split(' ')[0]}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="rounded-full p-2 text-black  hover:bg-white/10 hover:text-black"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-white px-5 py-1.5 text-sm font-semibold text-black shadow-xs transition hover:bg-white"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}