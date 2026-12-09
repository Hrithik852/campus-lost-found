import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  KeyRound,
  Phone,
  Mail,
  Check,
  X,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { STATUS_STYLES, formatEnum } from '../constants/options';

const CLAIM_BADGE = {
  PENDING: 'bg-gray-50 text-black border border-black/70',
  APPROVED: 'bg-gray-50 text-black border border-black/70',
  REJECTED: 'bg-gray-50 text-black border border-black/70',
  EXPIRED: 'bg-gray-50 text-black border border-black/70',
};

function ManageItemClaimsPanel({ item, onStatusChanged }) {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function loadClaims() {
    setLoading(true);
    try {
      const res = await api.get(`/claims/item/${item._id}`);
      setClaims(res.data.claims || []);
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClaims();
  }, [item._id, item.status]);

  async function handleApprove(claimId) {
    setBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.patch(`/claims/${claimId}/approve`);
      setFeedback({ type: 'success', text: res.data.message });
      onStatusChanged();
      loadClaims();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  async function handleReject(claimId) {
    setBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      await api.patch(`/claims/${claimId}/reject`);
      setFeedback({ type: 'success', text: 'Claim rejected.' });
      loadClaims();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyPin(e) {
    e.preventDefault();
    setBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post(`/claims/item/${item._id}/verify-pin`, {
        pin: pinInput.trim(),
      });
      setFeedback({ type: 'success', text: res.data.message });
      setPinInput('');
      onStatusChanged();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  async function handleRevoke() {
    setBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.patch(`/claims/item/${item._id}/revoke`);
      setFeedback({ type: 'success', text: res.data.message });
      onStatusChanged();
      loadClaims();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 border-t border-gray-200 pt-4">
      {feedback.text && (
        <div
          className={`mb-3 flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
            feedback.type === 'error'
              ? 'bg-rose-50 text-black'
              : 'bg-emerald-50 text-black'
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {feedback.text}
        </div>
      )}

      {}
      {item.status === 'HANDOVER_READY' && (
        <div className="mb-4 rounded-2xl border border-gray-200 bg-white/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-black">
              <KeyRound className="h-4 w-4" />
              Ready for Physical Handover — Enter Owner&apos;s 6-Digit PIN
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleRevoke}
              className="inline-flex items-center gap-1 rounded-full border  border-rose-200  bg-white px-3 py-1 text-[11px] font-semibold text-black  hover:bg-rose-50"
            >
              <RotateCcw className="h-3 w-3" />
              Revoke (No-Show)
            </button>
          </div>

          <form onSubmit={handleVerifyPin} className="mt-3 flex gap-2">
            <input
              type="text"
              required
              maxLength={6}
              pattern="\d{6}"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit PIN"
              className="w-44 rounded-xl border border-gray-200  bg-white px-3 py-2 text-sm font-bold tracking-widest outline-none focus:border-gray-200"
            />
            <button
              type="submit"
              disabled={busy || pinInput.length !== 6}
              className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-white disabled:opacity-50"
            >
              Confirm Return
            </button>
          </form>
        </div>
      )}

      {}
      <p className="text-xs font-bold text-black">
        Submitted Claims ({claims.length})
      </p>
      <p className="mt-0.5 text-[11px] text-black">
        Question: &ldquo;{item.verificationQuestion}&rdquo;
      </p>

      {loading ? (
        <p className="mt-3 text-xs text-black">Loading claims...</p>
      ) : claims.length === 0 ? (
        <p className="mt-3 text-xs text-black">
          No students have claimed this item yet.
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {claims.map((claim) => (
            <div
              key={claim._id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border  border-slate-100 bg-white/40 p-3.5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-black">
                    {claim.claimantId?.name || 'Student'}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      CLAIM_BADGE[claim.status] ||
                      'bg-gray-50 text-black border border-black/70'
                    }`}
                  >
                    {claim.status}
                  </span>
                </div>
                <p className="text-xs text-black">
                  <strong>Answer:</strong> {claim.answer}
                </p>

                {}
                {claim.claimantId?.phone && (
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-medium text-black">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {claim.claimantId.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {claim.claimantId.email}
                    </span>
                  </div>
                )}
              </div>

              {item.status === 'OPEN' && claim.status === 'PENDING' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleApprove(claim._id)}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-black  hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReject(claim._id)}
                    className="inline-flex items-center gap-1 rounded-full border  border-rose-200  bg-white px-3 py-1.5 text-xs font-semibold text-black  hover:bg-rose-50 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [tab, setTab] = useState(isAdmin ? 'SECURITY' : 'REPORTS');
  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [securityItems, setSecurityItems] = useState([]);
  const [expandedItemId, setExpandedItemId] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshAll() {
    setLoading(true);
    try {
      const requests = [api.get('/items/mine'), api.get('/claims/mine')];

      if (isAdmin) {
        requests.push(
          api.get('/items', { params: { type: 'FOUND', status: 'OPEN', limit: 50 } }),
          api.get('/items', {
            params: { type: 'FOUND', status: 'HANDOVER_READY', limit: 50 },
          })
        );
      }

      const results = await Promise.all(requests);
      setMyItems(results[0].data.items || []);
      setMyClaims(results[1].data.claims || []);

      if (isAdmin) {
        const combined = [
          ...(results[2].data.items || []),
          ...(results[3].data.items || []),
        ].filter((i) => i.handedToSecurity);
        setSecurityItems(combined);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshAll();
  }, [isAdmin]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-black">My Dashboard</h1>
          <p className="mt-1 text-xs text-black">
            Signed in as <strong>{user?.name}</strong> ({user?.email}) ·{' '}
            <span className="font-semibold text-black">{user?.role}</span>
          </p>
        </div>

        <div className="inline-flex rounded-full border border-gray-200  bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setTab('REPORTS')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'REPORTS'
                ? 'bg-gray-50 text-black'
                : 'text-black hover:text-black'
            }`}
          >
            My Reports ({myItems.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('CLAIMS')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'CLAIMS'
                ? 'bg-gray-50 text-black'
                : 'text-black hover:text-black'
            }`}
          >
            My Claims ({myClaims.length})
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setTab('SECURITY')}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                tab === 'SECURITY'
                  ? 'bg-gray-50 text-black'
                  : 'text-black hover:text-black'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Security Desk ({securityItems.length})
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="mt-10 text-center text-sm text-black">
          Loading dashboard...
        </p>
      ) : tab === 'REPORTS' ? (
        <div className="mt-6 space-y-4">
          {myItems.length === 0 ? (
            <div className="rounded-3xl border border-gray-200  bg-white p-10 text-center">
              <p className="text-sm font-semibold text-black">
                You haven&apos;t posted any reports yet.
              </p>
              <Link
                to="/report"
                className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
              >
                Submit a Report
              </Link>
            </div>
          ) : (
            myItems.map((item) => {
              const isExpanded = expandedItemId === item._id;
              const managedBySecurity = item.handedToSecurity && !isAdmin;

              return (
                <div
                  key={item._id}
                  className="rounded-2xl border border-gray-200  bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-black/70 bg-gray-50 px-2.5 py-0.5 text-[10px] font-bold text-black">
                          {item.type}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            STATUS_STYLES[item.status]
                          }`}
                        >
                          {formatEnum(item.status)}
                        </span>
                        <Link
                          to={`/items/${item._id}`}
                          className="text-sm font-bold text-black hover:underline"
                        >
                          {item.title}
                        </Link>
                      </div>
                      <p className="mt-1 text-xs text-black">
                        {formatEnum(item.zone)} ·{' '}
                        {new Date(item.eventTime).toLocaleDateString()}
                      </p>
                    </div>

                    {item.type === 'FOUND' &&
                      (managedBySecurity ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-black/70 bg-gray-50 px-3 py-1 text-[11px] font-semibold text-black">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Managed by Security Desk
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedItemId(isExpanded ? null : item._id)
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-white"
                        >
                          {isExpanded ? 'Hide Claims' : 'Manage Claims / PIN'}
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      ))}
                  </div>

                  {isExpanded && !managedBySecurity && (
                    <ManageItemClaimsPanel
                      item={item}
                      onStatusChanged={refreshAll}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : tab === 'CLAIMS' ? (
        <div className="mt-6 space-y-4">
          {myClaims.length === 0 ? (
            <div className="rounded-3xl border border-gray-200  bg-white p-10 text-center">
              <p className="text-sm font-semibold text-black">
                No claims submitted yet.
              </p>
              <Link
                to="/browse"
                className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
              >
                Browse Found Items
              </Link>
            </div>
          ) : (
            myClaims.map((claim) => (
              <div
                key={claim._id}
                className="rounded-2xl border border-gray-200  bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/items/${claim.itemId?._id}`}
                        className="text-sm font-bold text-black hover:underline"
                      >
                        {claim.itemId?.title || 'Item'}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          CLAIM_BADGE[claim.status]
                        }`}
                      >
                        {claim.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-black">
                      <strong>Your Answer:</strong> {claim.answer}
                    </p>
                  </div>

                  {claim.itemId?.status && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        STATUS_STYLES[claim.itemId.status]
                      }`}
                    >
                      Item: {formatEnum(claim.itemId.status)}
                    </span>
                  )}
                </div>

                {}
                {claim.handoverPin && (
                  <div className="mt-4 grid gap-4 rounded-2xl bg-white p-5 text-black sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-black">
                        Your 6-Digit Handover PIN
                      </p>
                      <p className="mt-1 font-mono text-3xl font-extrabold tracking-[0.25em]">
                        {claim.handoverPin}
                      </p>
                      <p className="mt-1 text-[11px] text-black/80">
                        Read this PIN to the finder at pickup to complete the
                        return.
                      </p>
                    </div>

                    {claim.finderContact && (
                      <div className="flex flex-col justify-center rounded-xl  bg-white/10 p-3.5 text-xs">
                        <p className="font-bold text-black">
                          {claim.itemId?.handedToSecurity
                            ? 'Collect from Campus Security Desk'
                            : `Finder: ${claim.finderContact.name}`}
                        </p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-black">
                          <Phone className="h-3.5 w-3.5" />
                          {claim.finderContact.phone}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-black">
                          <Mail className="h-3.5 w-3.5" />
                          {claim.finderContact.email}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {securityItems.length === 0 ? (
            <div className="rounded-3xl border border-gray-200  bg-white p-10 text-center text-sm text-black">
              No active items currently held at the Campus Security Desk.
            </div>
          ) : (
            securityItems.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-gray-200  bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          STATUS_STYLES[item.status]
                        }`}
                      >
                        {formatEnum(item.status)}
                      </span>
                      <Link
                        to={`/items/${item._id}`}
                        className="text-sm font-bold text-black hover:underline"
                      >
                        {item.title}
                      </Link>
                    </div>
                    <p className="mt-1 text-xs text-black">
                      Found at {formatEnum(item.zone)} · Turned in by{' '}
                      {item.reporterId?.name || 'Student'}
                    </p>
                  </div>
                </div>

                <ManageItemClaimsPanel
                  item={item}
                  onStatusChanged={refreshAll}
                />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}