import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Tag,
  Palette,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { STATUS_STYLES, formatEnum } from '../constants/options';

function ScoreBar({ label, value, max }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="flex justify-between text-[11px] font-medium text-black">
        <span>{label}</span>
        <span className="font-semibold text-black">
          {value}/{max}
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-white transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function ItemDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [myLostItems, setMyLostItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [claimOpen, setClaimOpen] = useState(false);
  const [answer, setAnswer] = useState('');
  const [linkedLostItemId, setLinkedLostItemId] = useState('');
  const [claimSubmitting, setClaimSubmitting] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([api.get(`/items/${id}`), api.get(`/items/${id}/matches`)])
      .then(([itemRes, matchRes]) => {
        if (!active) return;
        setItem(itemRes.data.item);
        setMatches(matchRes.data.matches || []);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || item?.type !== 'FOUND' || item?.status !== 'OPEN') return;
    api
      .get('/items/mine')
      .then((res) => {
        const openLost = (res.data.items || []).filter(
          (i) => i.type === 'LOST' && i.status === 'OPEN'
        );
        setMyLostItems(openLost);
      })
      .catch(() => {});
  }, [user, item?.type, item?.status]);

  async function handleClaimSubmit(e) {
    e.preventDefault();
    setClaimError('');
    setClaimSubmitting(true);

    try {
      await api.post(`/claims/item/${item._id}`, {
        answer: answer.trim(),
        linkedLostItemId: linkedLostItemId || null,
      });
      setClaimSuccess(true);
      setAnswer('');
    } catch (err) {
      setClaimError(getErrorMessage(err));
    } finally {
      setClaimSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-black">
        Loading item details...
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-sm font-semibold text-black">
          {error || 'Item not found'}
        </p>
        <Link
          to="/browse"
          className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
        >
          Back to Browse
        </Link>
      </div>
    );
  }

  const reporterId = item.reporterId?._id || item.reporterId;
  const isOwnerOfPost = user && reporterId === user.id;
  const canClaim =
    item.type === 'FOUND' && item.status === 'OPEN' && !isOwnerOfPost;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to="/browse"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Search Items
      </Link>

      {}
      <div className="mt-4 grid gap-6 rounded-3xl border border-gray-200  bg-white p-6 shadow-sm md:grid-cols-12 sm:p-8">
        <div className="md:col-span-5">
          <div className="flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-white">
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="text-center">
                <span className="inline-block rounded-full border border-black/70 bg-gray-50 px-4 py-1.5 text-xs font-bold text-black">
                  {formatEnum(item.category)}
                </span>
                <p className="mt-2 text-xs text-black">No photo provided</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-black/70 bg-gray-50 px-3 py-0.5 text-[11px] font-bold text-black">
                {item.type}
              </span>
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                  STATUS_STYLES[item.status] ||
                  'bg-gray-50 text-black border border-black/70'
                }`}
              >
                {formatEnum(item.status)}
              </span>
              {item.handedToSecurity && (
                <span className="inline-flex items-center gap-1 rounded-full border border-black/70 bg-gray-50 px-3 py-0.5 text-[11px] font-semibold text-black">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  At Campus Security Desk
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-bold text-black">
              {item.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-black">
              {item.description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-white/50 p-4 text-xs text-black">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-black" />
                <span>
                  <strong>Zone:</strong> {formatEnum(item.zone)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-black" />
                <span>
                  <strong>When:</strong>{' '}
                  {new Date(item.eventTime).toLocaleString()}
                </span>
              </div>
              {item.brand && (
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-black" />
                  <span>
                    <strong>Brand:</strong> {item.brand}
                  </span>
                </div>
              )}
              {item.color && (
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-black" />
                  <span>
                    <strong>Color:</strong> {item.color}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-3 text-xs text-black">
              Reported by{' '}
              <strong className="text-black">
                {item.reporterId?.name || 'Campus Member'}
              </strong>{' '}
              · Contact details remain hidden until a claim is approved.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {canClaim && (
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    navigate('/login');
                    return;
                  }
                  setClaimError('');
                  setClaimSuccess(false);
                  setClaimOpen(true);
                }}
                className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black shadow-sm transition hover:bg-white"
              >
                Claim This Item
              </button>
            )}

            {isOwnerOfPost && (
              <Link
                to="/dashboard"
                className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-white"
              >
                Manage in Dashboard
              </Link>
            )}
          </div>
        </div>
      </div>

      {}
      <section className="mt-10">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-black" />
          <h2 className="text-lg font-bold text-black">
            Weighted Auto-Matches ({matches.length})
          </h2>
        </div>
        <p className="mt-1 text-xs text-black">
          Opposite-type open items scoring 60/100 or higher across category,
          campus zone graph proximity, time window, and keyword overlap.
        </p>

        {matches.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-gray-200  bg-white p-6 text-center text-xs text-black">
            No opposite-type open reports currently score 60+ against this item.
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {matches.map((m) => (
              <div
                key={m.item._id}
                className="rounded-2xl border border-gray-200  bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/items/${m.item._id}`}
                      className="text-sm font-bold text-black hover:text-black hover:underline"
                    >
                      {m.item.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-black">
                      {formatEnum(m.item.zone)} ·{' '}
                      {new Date(m.item.eventTime).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-black/70 bg-gray-50 px-3 py-1 text-xs font-bold text-black">
                    {m.score}% Match
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <ScoreBar
                    label="Category"
                    value={m.breakdown.category}
                    max={35}
                  />
                  <ScoreBar
                    label="Zone Proximity"
                    value={m.breakdown.zone}
                    max={25}
                  />
                  <ScoreBar
                    label="Time Window"
                    value={m.breakdown.time}
                    max={20}
                  />
                  <ScoreBar
                    label="Keywords"
                    value={m.breakdown.keywords}
                    max={20}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {}
      {claimOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl  bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-black">
                  Blind Ownership Verification
                </h2>
                <p className="text-xs text-black">
                  Answer the finder&apos;s security question (max 3 attempts).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClaimOpen(false)}
                className="rounded-full p-1.5 text-black  hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {claimSuccess ? (
              <div className="mt-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-black" />
                <p className="mt-3 text-sm font-bold text-black">
                  Claim Submitted!
                </p>
                <p className="mt-1 text-xs text-black">
                  The finder will review your answer. Once approved, your
                  6-digit handover PIN and contact details will appear in your
                  Dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="mt-5 rounded-full bg-white px-6 py-2 text-xs font-semibold text-black hover:bg-white"
                >
                  Go to My Claims
                </button>
              </div>
            ) : (
              <form onSubmit={handleClaimSubmit} className="mt-5 space-y-4">
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-black">
                    Verification Question
                  </p>
                  <p className="mt-1 text-sm font-semibold text-black">
                    {item.verificationQuestion}
                  </p>
                </div>

                {claimError && (
                  <div className="flex items-center gap-2 rounded-xl  bg-rose-50 p-3 text-xs font-medium text-black">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {claimError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-black">
                    Your Answer *
                  </label>
                  <textarea
                    required
                    minLength={2}
                    rows={3}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Provide specific proof only the owner would know..."
                    className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200 focus:ring-2 focus:ring-gray-300"
                  />
                </div>

                {myLostItems.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-black">
                      Link Your Lost Report (Optional — auto-closes on return)
                    </label>
                    <select
                      value={linkedLostItemId}
                      onChange={(e) => setLinkedLostItemId(e.target.value)}
                      className="mt-1 w-full rounded-xl border  border-slate-200 px-3 py-2 text-xs outline-none focus:border-gray-200"
                    >
                      <option value="">Do not link a lost report</option>
                      {myLostItems.map((lost) => (
                        <option key={lost._id} value={lost._id}>
                          {lost.title} ({formatEnum(lost.zone)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={claimSubmitting}
                  className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-black hover:bg-white disabled:opacity-50"
                >
                  {claimSubmitting ? 'Submitting Claim...' : 'Submit Claim'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}