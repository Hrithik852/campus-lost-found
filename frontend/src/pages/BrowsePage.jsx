import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  Wallet,
  Smartphone,
  KeyRound,
  BookOpen,
  CreditCard,
  Cpu,
  ShoppingBag,
  Package,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '../api/client';
import {
  CATEGORIES,
  ZONES,
  STATUS_STYLES,
  formatEnum,
} from '../constants/options';

const CATEGORY_ICONS = {
  ID_CARD: CreditCard,
  WALLET: Wallet,
  PHONE: Smartphone,
  KEYS: KeyRound,
  NOTEBOOK: BookOpen,
  ELECTRONICS: Cpu,
  BOTTLE_BAG: ShoppingBag,
  OTHER: Package,
};

export function BrowsePage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    type: 'FOUND',
    category: '',
    zone: '',
    status: 'OPEN',
    search: '',
    page: 1,
  });
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = { page: filters.page, limit: 9 };
    if (filters.type) params.type = filters.type;
    if (filters.category) params.category = filters.category;
    if (filters.zone) params.zone = filters.zone;
    if (filters.status) params.status = filters.status;
    if (filters.search) params.search = filters.search;

    api
      .get('/items', { params })
      .then((res) => {
        if (!active) return;
        setItems(res.data.items || []);
        setPagination(res.data.pagination || { total: 0, page: 1, pages: 1 });
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput.trim(), page: 1 }));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-black">
            {filters.type === 'FOUND'
              ? `We found ${pagination.total} ${formatEnum(filters.status).toLowerCase()} items`
              : `${pagination.total} ${formatEnum(filters.status).toLowerCase()} lost reports`}
          </h1>
          <p className="mt-1 text-xs text-black">
            Filter by category, campus zone, or keywords to locate your item.
          </p>
        </div>

        {}
        <div className="inline-flex rounded-full border border-gray-200  bg-white p-1 shadow-xs">
          {[
            { value: 'FOUND', label: 'Found Items' },
            { value: 'LOST', label: 'Lost Reports' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, type: tab.value, page: 1 }))
              }
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filters.type === tab.value
                  ? 'border border-black/70 bg-gray-50 text-black shadow-xs'
                  : 'text-black hover:text-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {}
      <form
        onSubmit={handleSearchSubmit}
        className="mt-6 grid gap-3 rounded-2xl border border-gray-200  bg-white p-4 shadow-xs md:grid-cols-12"
      >
        <select
          value={filters.category}
          onChange={(e) =>
            setFilters((p) => ({ ...p, category: e.target.value, page: 1 }))
          }
          className="rounded-xl border  border-slate-200 px-3 py-2 text-xs font-medium text-black outline-none focus:border-gray-200 md:col-span-3"
        >
          <option value="">Show all categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={filters.zone}
          onChange={(e) =>
            setFilters((p) => ({ ...p, zone: e.target.value, page: 1 }))
          }
          className="rounded-xl border  border-slate-200 px-3 py-2 text-xs font-medium text-black outline-none focus:border-gray-200 md:col-span-2"
        >
          <option value="">All campus zones</option>
          {ZONES.map((z) => (
            <option key={z.value} value={z.value}>
              {z.label}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) =>
            setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))
          }
          className="rounded-xl border  border-slate-200 px-3 py-2 text-xs font-medium text-black outline-none focus:border-gray-200 md:col-span-2"
        >
          <option value="OPEN">Open</option>
          <option value="HANDOVER_READY">Handover Ready</option>
          <option value="RETURNED">Returned</option>
        </select>

        <div className="relative md:col-span-3">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-black" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search brand, color, title..."
            className="w-full rounded-full border  border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-gray-200 focus:ring-2 focus:ring-gray-300"
          />
        </div>

        <button
          type="submit"
          className="rounded-full border border-black/70 bg-gray-50 px-4 py-2 text-xs font-semibold text-black shadow-xs transition hover:bg-white active:bg-gray-50 md:col-span-2"
        >
          Search
        </button>
      </form>

      {}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border  border-slate-100  bg-white p-5"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-gray-200  bg-white p-12 text-center shadow-xs">
          <p className="text-base font-semibold text-black">
            No matching items found
          </p>
          <p className="mt-1 text-xs text-black">
            Try clearing your filters or submit a report so we notify you when a
            match arrives.
          </p>
          <Link
            to={`/report?type=${filters.type === 'FOUND' ? 'LOST' : 'FOUND'}`}
            className="mt-5 inline-block rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-white"
          >
            Submit a Report
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const Icon = CATEGORY_ICONS[item.category] || Package;
            return (
              <article
                key={item._id}
                className="flex flex-col justify-between rounded-2xl border  border-slate-200/80  bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-1 text-sm font-bold text-black">
                      {item.title}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        STATUS_STYLES[item.status] ||
                        'bg-gray-50 text-black border border-black/70'
                      }`}
                    >
                      {formatEnum(item.status)}
                    </span>
                  </div>

                  {}
                  <div className="mt-3.5 flex h-40 items-center justify-center overflow-hidden rounded-xl bg-white/70">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-black/80">
                        <Icon className="h-11 w-11 stroke-[1.5]" />
                        <span className="mt-2 text-[11px] font-medium text-black">
                          {formatEnum(item.category)}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs text-black">
                    {item.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-black">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-black" />
                      {formatEnum(item.zone)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-black" />
                      {new Date(item.eventTime).toLocaleDateString()}
                    </span>
                    {item.handedToSecurity && (
                      <span className="inline-flex items-center gap-1 font-semibold text-black">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Security Desk
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 text-center">
                  <Link
                    to={`/items/${item._id}`}
                    className="inline-block w-full rounded-full border border-gray-200  bg-white py-2 text-xs font-semibold text-black transition hover:bg-white hover:text-black"
                  >
                    {item.type === 'FOUND' && item.status === 'OPEN'
                      ? 'Claim Item'
                      : 'View Details'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {}
      {pagination.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4 text-xs font-medium text-black">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
            className="inline-flex items-center gap-1 rounded-full border  border-slate-200  bg-white px-4 py-1.5 hover:bg-white disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <span>
            {pagination.page} / {pagination.pages}
          </span>
          <button
            type="button"
            disabled={pagination.page >= pagination.pages}
            onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
            className="inline-flex items-center gap-1 rounded-full border  border-slate-200  bg-white px-4 py-1.5 hover:bg-white disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}