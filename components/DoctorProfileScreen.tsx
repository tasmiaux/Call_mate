"use client";

import { useState } from "react";
import { DEMO_CLINIC_NAME } from "@/lib/receptionistScript";

type DoctorProfileScreenProps = {
  onBook: () => void;
};

type TabKey = "about" | "reviews" | "availability";

const TABS: { key: TabKey; label: string }[] = [
  { key: "about", label: "About" },
  { key: "reviews", label: "Reviews" },
  { key: "availability", label: "Availability" },
];

const STATS = [
  { value: "12 yrs", label: "Experience" },
  { value: "3,700+", label: "Patients" },
  { value: "3", label: "Languages" },
];

const REVIEWS = [
  {
    name: "Anita K.",
    rating: 5,
    text: "Very gentle and explained everything clearly.",
  },
  {
    name: "Rohit S.",
    rating: 4,
    text: "Short wait and a clean clinic. Would visit again.",
  },
];

const SLOTS = [
  { day: "Monday to Friday", time: "9:00 am to 1:00 pm" },
  { day: "Saturday", time: "10:30 am, 11:30 am" },
  { day: "Sunday", time: "Closed" },
];

// Photo lives at public/doctor.jpg. Bump the ?v= number whenever you swap the photo.
const DOCTOR_PHOTO_SRC = "/doctor.jpg?v=2";

function Stars({ rating }: { rating: number }) {
  const percent = (rating / 5) * 100;
  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className="relative inline-block whitespace-nowrap text-lg leading-none"
    >
      <span className="text-zinc-200">★★★★★</span>
      <span
        className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-amber-400"
        style={{ width: `${percent}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}

function DoctorPhoto() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={DOCTOR_PHOTO_SRC}
      alt="Dr. Meera Rao (demo photo)"
      className="absolute inset-0 h-full w-full object-cover object-top"
    />
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

export function DoctorProfileScreen({ onBook }: DoctorProfileScreenProps) {
  const [tab, setTab] = useState<TabKey>("about");

  return (
    <section className="flex flex-1 flex-col pt-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">
          Doctor&apos;s Profile
        </h1>
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500">
          Demo data
        </span>
      </header>

      <div className="mt-5 flex items-stretch gap-3">
        <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800">
                <span className="text-amber-400">★</span> 4.7
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                ₹500 consult
              </span>
            </div>
            <h2 className="mt-4 text-xl font-semibold text-zinc-900">
              Dr. Meera Rao
            </h2>
            <p className="text-sm text-zinc-500">Dentist</p>
            <p className="text-sm text-zinc-500">{DEMO_CLINIC_NAME}</p>
          </div>
          <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700">
            <PhoneIcon />
            Phone bookings only
          </span>
        </div>
        <div className="relative h-44 w-40 shrink-0 overflow-hidden rounded-3xl bg-emerald-50">
          <DoctorPhoto />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 rounded-2xl bg-zinc-50 py-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-base font-semibold text-zinc-900">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-zinc-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div
        role="tablist"
        aria-label="Doctor details"
        className="mt-6 grid grid-cols-3 border-b border-zinc-200"
      >
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`-mb-px border-b-2 pb-3 text-sm transition ${
              tab === item.key
                ? "border-zinc-900 font-medium text-zinc-900"
                : "border-transparent text-zinc-400"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="min-h-[190px] flex-1 py-5" role="tabpanel">
        {tab === "about" ? (
          <div>
            <h3 className="text-base font-semibold text-zinc-900">
              About the doctor
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Dr. Rao is a general dentist with 12 years of experience in
              check-ups, cleaning and fillings. She is known for a calm,
              patient approach. The clinic speaks Kannada, Hindi and English.
            </p>
            <div className="mt-4">
              <h3 className="text-base font-semibold text-zinc-900">
                Location
              </h3>
              <div className="mt-2 overflow-hidden rounded-2xl border border-zinc-200">
                <svg
                  viewBox="0 0 320 140"
                  role="img"
                  aria-label={`Demo map showing ${DEMO_CLINIC_NAME}`}
                  className="block h-32 w-full"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <rect width="320" height="140" fill="#f4f4f5" />
                  {/* park and water */}
                  <rect
                    x="10"
                    y="12"
                    width="70"
                    height="46"
                    rx="8"
                    fill="#d1fae5"
                  />
                  <rect
                    x="236"
                    y="84"
                    width="74"
                    height="44"
                    rx="8"
                    fill="#dbeafe"
                  />
                  {/* roads */}
                  <path d="M0 78 H320" stroke="#ffffff" strokeWidth="14" />
                  <path d="M120 0 V140" stroke="#ffffff" strokeWidth="12" />
                  <path d="M0 30 L320 112" stroke="#ffffff" strokeWidth="7" />
                  <path d="M200 0 V78" stroke="#ffffff" strokeWidth="6" />
                  {/* pin */}
                  <circle cx="160" cy="84" r="16" fill="#10b981" opacity="0.18" />
                  <path
                    d="M160 94 C150 80 146 74 146 67 A14 14 0 1 1 174 67 C174 74 170 80 160 94 Z"
                    fill="#18181b"
                  />
                  <circle cx="160" cy="67" r="5" fill="#ffffff" />
                </svg>
                <div className="flex items-center justify-between bg-white px-4 py-3">
                  <p className="text-sm font-medium text-zinc-900">
                    {DEMO_CLINIC_NAME}
                  </p>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">
                    Demo location
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "reviews" ? (
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-zinc-900">
                Reviews &amp; Ratings
              </h3>
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-zinc-900 px-2 text-xs font-medium text-white">
                34
              </span>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <p className="text-5xl font-semibold text-zinc-900">4.7</p>
              <div>
                <Stars rating={4.7} />
                <p className="mt-1 text-xs text-zinc-400">Overall rating</p>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {REVIEWS.map((review) => (
                <li
                  key={review.name}
                  className="rounded-2xl bg-zinc-50 px-4 py-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-zinc-900">
                      {review.name}
                    </p>
                    <Stars rating={review.rating} />
                  </div>
                  <p className="mt-1 text-sm text-zinc-600">{review.text}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {tab === "availability" ? (
          <div>
            <h3 className="text-base font-semibold text-zinc-900">
              Clinic hours
            </h3>
            <ul className="mt-3 space-y-2">
              {SLOTS.map((slot) => (
                <li
                  key={slot.day}
                  className="flex items-center justify-between rounded-2xl bg-zinc-50 px-4 py-3 text-sm"
                >
                  <span className="text-zinc-900">{slot.day}</span>
                  <span className="text-zinc-500">{slot.time}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="sticky bottom-0 bg-white pb-4 pt-3">
        <button
          type="button"
          onClick={onBook}
          className="w-full rounded-full bg-zinc-900 px-6 py-4 text-base font-medium text-white transition hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          Book Now
        </button>
        <p className="mt-3 text-center text-xs leading-snug text-zinc-500">
          This clinic only takes phone bookings. CallMate will call them for
          you, so you don&apos;t need to hear or speak on the call.
        </p>
      </div>
    </section>
  );
}