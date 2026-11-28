"use client";

import { PillButton } from "@/components/PillButton";
import type { BookingResult } from "@/lib/callMachine";
import { buildIcs } from "@/lib/receptionistScript";

type BookedScreenProps = {
  booking: NonNullable<BookingResult>;
  onReset: () => void;
};

function downloadIcs(booking: NonNullable<BookingResult>) {
  const blob = new Blob([buildIcs(booking)], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "callmate-appointment.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function BookedScreen({ booking, onReset }: BookedScreenProps) {
  return (
    <div className="flex flex-1 flex-col px-1 pb-4 pt-8">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <BookedIllustration />
        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-zinc-900">
          Appointment Booked!
        </h1>
        <p className="mt-3 max-w-[18rem] text-sm leading-6 text-zinc-500">
          Your appointment at {booking.clinic}{" "}
          <span className="text-zinc-400">(demo)</span> has been confirmed.
        </p>
        <div className="mt-6 w-full rounded-2xl bg-zinc-50 px-4 py-4 text-left">
          <p className="text-sm text-zinc-500">Clinic</p>
          <p className="text-base font-medium text-zinc-900">
            {booking.clinic}{" "}
            <span className="text-xs font-normal text-zinc-400">demo</span>
          </p>
          <p className="mt-3 text-sm text-zinc-500">When</p>
          <p className="text-base font-medium text-zinc-900">
            {booking.day} at {booking.time}
          </p>
          <p className="mt-3 text-sm text-zinc-500">Patient</p>
          <p className="text-base font-medium text-zinc-900">
            {booking.patientName}
          </p>
        </div>
        <p className="mt-4 text-sm text-zinc-500">{booking.summary}</p>
      </div>
      <div className="flex flex-col gap-3 pt-6">
        <PillButton onClick={() => downloadIcs(booking)}>
          Add to your calendar
        </PillButton>
        <PillButton variant="outline" onClick={onReset}>
          New booking
        </PillButton>
      </div>
    </div>
  );
}

function BookedIllustration() {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-28 w-44"
      aria-hidden="true"
      fill="none"
    >
      <circle cx="28" cy="28" r="6" fill="#DDD6FE" />
      <path
        d="M148 22l4 7 8 1-6 5 1 8-7-4-7 4 1-8-6-5 8-1 4-7z"
        fill="#C4B5FD"
      />
      <rect x="150" y="48" width="14" height="8" rx="4" fill="#BBF7D0" />
      <rect x="22" y="70" width="18" height="8" rx="4" fill="#BBF7D0" />
      <circle cx="156" cy="78" r="7" fill="#E9D5FF" />
      <rect x="62" y="48" width="56" height="42" rx="10" fill="#F4F4F5" />
      <rect x="70" y="56" width="40" height="26" rx="4" fill="#FFFFFF" stroke="#E4E4E7" />
      <rect x="108" y="38" width="28" height="28" rx="8" fill="#FCE7F3" />
      <path
        d="M122 46v12M116 52h12"
        stroke="#F472B6"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="78" cy="40" r="12" fill="#E7E5E4" />
      <path
        d="M66 78c2-14 24-14 26 0"
        fill="#A3E635"
      />
      <path
        d="M64 88c6-16 32-16 38 0v6H64v-6z"
        fill="#86EFAC"
      />
    </svg>
  );
}
