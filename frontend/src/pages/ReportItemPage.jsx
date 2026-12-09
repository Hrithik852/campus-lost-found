import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  AlertCircle,
  ShieldCheck,
  MapPin,
  ArrowRight,
  X,
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client';
import { CATEGORIES, ZONES, formatEnum } from '../constants/options';

function defaultDateTimeLocal() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export function ReportItemPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialType = searchParams.get('type') === 'FOUND' ? 'FOUND' : 'LOST';

  const [form, setForm] = useState({
    type: initialType,
    category: 'WALLET',
    zone: 'LIBRARY',
    title: '',
    description: '',
    color: '',
    brand: '',
    eventTime: defaultDateTimeLocal(),
    imageUrl: '',
    handedToSecurity: false,
    verificationQuestion: '',
  });

  const [previewMatches, setPreviewMatches] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
const [uploadingImage, setUploadingImage] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType === 'FOUND' || paramType === 'LOST') {
      setForm((prev) => ({ ...prev, type: paramType }));
    }
  }, [searchParams]);

  useEffect(() => {
    if (form.title.trim().length < 3) {
      setPreviewMatches([]);
      return;
    }

    const timer = setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const res = await api.post('/items/preview-matches', {
          type: form.type,
          category: form.category,
          zone: form.zone,
          title: form.title.trim(),
          description: form.description.trim(),
          color: form.color.trim(),
          brand: form.brand.trim(),
          eventTime: new Date(form.eventTime).toISOString(),
        });
        setPreviewMatches(res.data.matches || []);
      } catch {
        setPreviewMatches([]);
      } finally {
        setPreviewLoading(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [
    form.type,
    form.category,
    form.zone,
    form.title,
    form.description,
    form.color,
    form.brand,
    form.eventTime,
  ]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        type: form.type,
        category: form.category,
        zone: form.zone,
        title: form.title.trim(),
        description: form.description.trim(),
        color: form.color.trim(),
        brand: form.brand.trim(),
        eventTime: new Date(form.eventTime).toISOString(),
        imageUrl: form.imageUrl.trim(),
        handedToSecurity: form.type === 'FOUND' ? form.handedToSecurity : false,
        ...(form.type === 'FOUND' && {
          verificationQuestion: form.verificationQuestion.trim(),
        }),
      };

      const res = await api.post('/items', payload);
      const { item, potentialMatches } = res.data;

      if (potentialMatches && potentialMatches.length > 0) {
        setCreatedResult({ item, potentialMatches });
      } else {
        navigate(`/items/${item._id}`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }
async function handleImageUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  setError('');
  setUploadingImage(true);
  try {
    const formData = new FormData();
    formData.append('image', file);

    const res = await api.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    setUploadingImage(false);
  }
}
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-3xl border border-gray-200  bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-black">
              {form.type === 'FOUND' ? 'Report a Found Item' : 'Report a Lost Item'}
            </h1>
            <p className="mt-1 text-xs text-black">
              We check for existing matches in real time as you type.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-gray-200 bg-white/70 p-1">
            {[
              { value: 'LOST', label: 'I Lost Something' },
              { value: 'FOUND', label: 'I Found Something' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setForm((p) => ({ ...p, type: tab.value }))}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  form.type === tab.value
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
        {(previewLoading || previewMatches.length > 0) && (
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white/80 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-black">
              <Sparkles className="h-4 w-4 text-black" />
              {previewLoading
                ? 'Checking existing campus reports for matches...'
                : `Wait — we already found ${previewMatches.length} similar ${
                    form.type === 'LOST' ? 'found' : 'lost'
                  } item${previewMatches.length > 1 ? 's' : ''}! Is this yours?`}
            </div>

            {!previewLoading && previewMatches.length > 0 && (
              <div className="mt-3 space-y-2">
                {previewMatches.map((m) => (
                  <div
                    key={m.item._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl  bg-white p-3 shadow-xs ring-1 ring-gray-300"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-black/70 bg-gray-50 px-2 py-0.5 text-[10px] font-bold text-black">
                          {m.score}% Match
                        </span>
                        <span className="text-xs font-bold text-black">
                          {m.item.title}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-black">
                        <MapPin className="h-3 w-3 text-black" />
                        {formatEnum(m.item.zone)} ·{' '}
                        {new Date(m.item.eventTime).toLocaleDateString()}
                      </p>
                    </div>

                    <Link
                      to={`/items/${m.item._id}`}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-black hover:bg-white"
                    >
                      {form.type === 'LOST' ? 'View & Claim' : 'View Report'}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-center gap-2 rounded-xl  bg-rose-50 p-3 text-xs font-medium text-black">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-black">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full rounded-xl border  border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-gray-200"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-black">
                Campus Zone *
              </label>
              <select
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
                className="mt-1 w-full rounded-xl border  border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-gray-200"
              >
                {ZONES.map((z) => (
                  <option key={z.value} value={z.value}>
                    {z.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-black">
              Item Title *
            </label>
            <input
              type="text"
              required
              minLength={3}
              placeholder="e.g., Black Wildhorn Leather Wallet"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200 focus:ring-2 focus:ring-gray-300"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-black">
                Color
              </label>
              <input
                type="text"
                placeholder="e.g., Black"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-black">
                Brand
              </label>
              <input
                type="text"
                placeholder="e.g., Wildhorn"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-black">
                {form.type === 'FOUND' ? 'When Found *' : 'When Lost *'}
              </label>
              <input
                type="datetime-local"
                required
                value={form.eventTime}
                onChange={(e) => setForm({ ...form, eventTime: e.target.value })}
                className="mt-1 w-full rounded-xl border  border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-gray-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-black">
              Description *
            </label>
            <textarea
              required
              minLength={5}
              rows={3}
              placeholder="Describe where it was lost/found and any general details (keep one secret detail hidden if you found it)."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-xl border  border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-200 focus:ring-2 focus:ring-gray-300"
            />
          </div>

        <div>
  <label className="block text-xs font-semibold text-black">
    Item Photo (Optional — JPEG, PNG, WebP up to 5 MB)
  </label>

  <div className="mt-1.5 flex items-center gap-4">
    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      disabled={uploadingImage}
      onChange={handleImageUpload}
      className="block w-full text-xs text-black file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-xs file:font-semibold file:text-black hover:file:bg-white"
    />

    {form.imageUrl && (
      <button
        type="button"
        onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
        className="shrink-0 text-xs font-semibold text-black hover:underline"
      >
        Remove
      </button>
    )}
  </div>

  {uploadingImage && (
    <p className="mt-2 text-xs font-medium text-black">
      Uploading to ImageKit...
    </p>
  )}

  {form.imageUrl && !uploadingImage && (
    <img
      src={form.imageUrl}
      alt="Uploaded preview"
      className="mt-3 h-36 w-36 rounded-2xl border border-gray-200 object-cover"
    />
  )}
</div>

          {}
          {form.type === 'FOUND' && (
            <div className="space-y-4 rounded-2xl border border-gray-200 bg-white/50 p-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-black">
                  <ShieldCheck className="h-4 w-4 text-black" />
                  Blind Verification Question *
                </label>
                <p className="mt-0.5 text-[11px] text-black">
                  Ask about a detail only the real owner knows (e.g., lock-screen
                  wallpaper, keychain charm, or sticker inside).
                </p>
                <input
                  type="text"
                  required
                  minLength={5}
                  placeholder="e.g., What card or sticker is inside the coin pocket?"
                  value={form.verificationQuestion}
                  onChange={(e) =>
                    setForm({ ...form, verificationQuestion: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-gray-200  bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gray-200"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-black">
                <input
                  type="checkbox"
                  checked={form.handedToSecurity}
                  onChange={(e) =>
                    setForm({ ...form, handedToSecurity: e.target.checked })
                  }
                  className="h-4 w-4 rounded  border-slate-300 text-black focus:ring-gray-300"
                />
                I handed this item to the Campus Security Desk (transfers claim
                approval to Security Admin)
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="w-full rounded-full bg-white py-3 text-sm font-semibold text-black shadow-sm transition hover:bg-white disabled:opacity-50"
          >
            {submitting
              ? 'Submitting & Running Matcher...'
              : form.type === 'FOUND'
                ? 'Submit Found Report'
                : 'Submit Lost Report'}
          </button>
        </form>
      </div>

      {}
      {createdResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl  bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-black">
                    Potential Matches Found!
                  </h2>
                  <p className="text-xs text-black">
                    Your report was saved, and we notified the matched owners.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/items/${createdResult.item._id}`)}
                className="rounded-full p-1.5 text-black  hover:bg-slate-100 hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 max-h-72 space-y-3 overflow-y-auto">
              {createdResult.potentialMatches.map((m) => (
                <div
                  key={m.item._id}
                  className="rounded-2xl border border-gray-200 bg-white/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-black">
                      {m.item.title}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-black">
                      {m.score}% Match
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-black">
                    {formatEnum(m.item.zone)} · Category {m.breakdown.category}/35 ·
                    Zone {m.breakdown.zone}/25 · Time {m.breakdown.time}/20 ·
                    Keywords {m.breakdown.keywords}/20
                  </p>
                  <div className="mt-3">
                    <Link
                      to={`/items/${m.item._id}`}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-white"
                    >
                      {createdResult.item.type === 'LOST'
                        ? 'Yes, this is mine → Claim'
                        : 'Inspect Match'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => navigate(`/items/${createdResult.item._id}`)}
                className="rounded-full border  border-slate-200 px-5 py-2 text-xs font-semibold text-black  hover:bg-slate-50"
              >
                Continue to My Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}