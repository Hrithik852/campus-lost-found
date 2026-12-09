import { Link } from 'react-router-dom';
import {
  Search,
  Upload,
  ShieldCheck,
  Sparkles,
  KeyRound,
  MapPin,
} from 'lucide-react';
import image from '../../public/img.jpg'

const FAQS = [
  {
    q: 'How does automatic matching work?',
    a: 'Whenever a Lost or Found report is submitted, our weighted engine scores opposite-type open items out of 100 using category match (35 pts), campus zone proximity (25 pts), time window with a 24-hour grace buffer (20 pts), and keyword overlap (20 pts).',
  },
  {
    q: 'How do you stop strangers from claiming valuable items?',
    a: 'Every Found report requires a blind verification question set by the finder. Claimants must answer it before the finder approves ownership, and users are capped at 3 attempts per item.',
  },
  {
    q: 'How is my personal contact information protected?',
    a: 'Phone numbers and emails are stripped at the database level on all public feeds. Contact details are only unmasked between the finder and owner after a claim is approved, and re-masked once returned.',
  },
  {
    q: 'What is the 6-digit Handover PIN for?',
    a: 'Approving a claim generates a one-time 6-digit PIN visible only to the owner. At physical pickup, the owner reads the PIN to the finder to transition the item to RETURNED.',
  },
  {
    q: 'What if I drop a found item at the Campus Security Desk?',
    a: 'Check "Handed to Security Desk" while submitting the Found report. Control automatically transfers to the Security Admin account so the desk handles verification and PIN handover.',
  },
];

export function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      {}
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-black sm:text-5xl">
            Lost something?
            <br />
            Found something?
            <br />
            <span className="text-black">Report it.</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-black">
            Welcome to the Campus Lost &amp; Found portal. Report lost or found
            items across campus zones, get instant weighted match alerts before
            you even finish posting, and complete verified returns safely.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/browse"
              className="rounded-full bg-gray-50 px-6 py-2.5 text-sm font-semibold text-black shadow-sm transition hover:bg-white active:bg-gray-50"
            >
              Browse Unclaimed Items
            </Link>
            <Link
              to="/report"
              className="rounded-full border border-gray-200  bg-gray-50 px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-white active:bg-gray-50"
            >
              Submit a Report
            </Link>
          </div>
        </div>

        {}
        <img src={image} className='h-80 w-180'  alt="" />
      </section>

      {}
      <section className="mt-16 text-center">
        <h2 className="text-2xl font-bold text-black">
          What would you like to do?
        </h2>
        <p className="mt-1 text-xs text-black">Select an action below</p>

        <div className="mx-auto mt-8 grid max-w-2xl gap-6 sm:grid-cols-2">
          <div className="flex flex-col items-center rounded-3xl border border-gray-200  bg-white p-7 shadow-xs transition hover:shadow-md">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-black">
              <Upload className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-black">
              Report Found Items
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-black">
              Post the details of an item you found, add a verification
              question, and notify matching owners instantly.
            </p>
            <Link
              to="/report?type=FOUND"
              className="mt-6 rounded-full bg-gray-50 px-6 py-2 text-xs font-semibold text-black shadow-xs transition hover:bg-white active:bg-gray-50"
            >
              I found something
            </Link>
          </div>

          <div className="flex flex-col items-center rounded-3xl border border-gray-200  bg-white p-7 shadow-xs transition hover:shadow-md">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-black">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-black">
              Look for Lost Items
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-black">
              Check if your item was already turned in, or file a Lost report so
              you get notified the moment a match appears.
            </p>
            <Link
              to="/report?type=LOST"
              className="mt-6 rounded-full bg-gray-50 px-6 py-2 text-xs font-semibold text-black shadow-xs transition hover:bg-white active:bg-gray-50"
            >
              I lost something
            </Link>
          </div>
        </div>
      </section>

      {}
      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-black">
          Frequently asked questions
        </h2>

        <div className="mt-6 divide-y divide-gray-200 rounded-3xl border border-gray-200  bg-white p-6 shadow-xs sm:p-8">
          {FAQS.map((item) => (
            <div key={item.q} className="py-4 first:pt-0 last:pb-0">
              <h3 className="text-sm font-bold text-black">Q: {item.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-black">
                A: {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}