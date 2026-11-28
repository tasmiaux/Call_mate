import type { CaptionSpeaker } from "@/lib/callMachine";

export type ScriptLang = "hi-IN" | "kn-IN";

export type ScriptLine = {
  speaker: CaptionSpeaker;
  text: string;
  translation: string;
  lang: ScriptLang;
};

export type ParsedRequest = {
  specialty: string;
  day: string;
};

export const DEMO_CLINIC_NAME = "Seva Care Clinic";

const SPECIALTIES: { keys: string[]; label: string }[] = [
  { keys: ["dentist", "dental", "teeth", "tooth"], label: "dentist" },
  { keys: ["eye", "ophthal", "optic"], label: "eye" },
  { keys: ["skin", "derma"], label: "skin" },
  { keys: ["doctor", "clinic", "physician"], label: "doctor" },
];

const DAYS: { keys: string[]; label: string }[] = [
  { keys: ["monday"], label: "Monday" },
  { keys: ["tuesday"], label: "Tuesday" },
  { keys: ["wednesday"], label: "Wednesday" },
  { keys: ["thursday"], label: "Thursday" },
  { keys: ["friday"], label: "Friday" },
  { keys: ["saturday"], label: "Saturday" },
  { keys: ["sunday"], label: "Sunday" },
];

function includesKey(text: string, keys: string[]): boolean {
  return keys.some((key) => text.includes(key));
}

export function parseRequest(requestText: string): ParsedRequest {
  const text = requestText.toLowerCase();
  const specialty =
    SPECIALTIES.find((item) => includesKey(text, item.keys))?.label ?? "doctor";
  const day =
    DAYS.find((item) => includesKey(text, item.keys))?.label ?? "Saturday";
  return { specialty, day };
}

export function agentGreeting(parsed: ParsedRequest): ScriptLine {
  const specialtyPhrase =
    parsed.specialty === "dentist"
      ? "dentist"
      : parsed.specialty === "eye"
        ? "eye doctor"
        : parsed.specialty === "skin"
          ? "skin doctor"
          : "doctor";

  return {
    speaker: "agent",
    text: `Namaste, main CallMate se bol rahi hoon. ${specialtyPhrase} ke liye ${parsed.day} ko appointment chahiye.`,
    translation: `Hello, this is CallMate. We need a ${specialtyPhrase} appointment on ${parsed.day}.`,
    lang: "hi-IN",
  };
}

export function receptionistTimeQuestion(parsed: ParsedRequest): ScriptLine {
  return {
    speaker: "receptionist",
    text: `${parsed.day} morning, 10:30 ya 11:30?`,
    translation: `${parsed.day} morning, 10:30 or 11:30?`,
    lang: "hi-IN",
  };
}

export function agentChosenTime(time: string): ScriptLine {
  return {
    speaker: "agent",
    text: `Ji, ${time} rakhiye please.`,
    translation: `Yes, please keep ${time}.`,
    lang: "hi-IN",
  };
}

export function receptionistHold(): ScriptLine {
  return {
    speaker: "receptionist",
    text: "Ek minute hold kijiye.",
    translation: "Please hold for a minute.",
    lang: "hi-IN",
  };
}

export function receptionistAskName(): ScriptLine {
  return {
    speaker: "receptionist",
    text: "Patient na hesaru? Naam bataiye please.",
    translation: "What is the patient's name? Please tell me the name.",
    lang: "kn-IN",
  };
}

export function agentSpeakName(name: string): ScriptLine {
  return {
    speaker: "agent",
    text: `Patient ka naam ${name} hai.`,
    translation: `The patient's name is ${name}.`,
    lang: "hi-IN",
  };
}

export function receptionistConfirm(
  parsed: ParsedRequest,
  time: string,
  name: string,
): ScriptLine {
  return {
    speaker: "receptionist",
    text: `Haan, booking confirm. ${parsed.day} ${time}, ${name}. Dhanyavaada, banni matte!`,
    translation: `Yes, the booking is confirmed. ${parsed.day} at ${time}, for ${name}. Thank you, please come again!`,
    lang: "kn-IN",
  };
}

export function parseTimeChoice(raw: string): "10:30" | "11:30" | null {
  const text = raw.toLowerCase().replace(/[.:-]/g, " ").replace(/\s+/g, " ").trim();
  if (
    text.includes("10 30") ||
    text.includes("1030") ||
    text.includes("ten thirty") ||
    (/\b10\b/.test(text) && text.includes("thirty"))
  ) {
    return "10:30";
  }
  if (
    text.includes("11 30") ||
    text.includes("1130") ||
    text.includes("eleven thirty") ||
    (/\b11\b/.test(text) && text.includes("thirty"))
  ) {
    return "11:30";
  }
  if (raw.includes("10:30") || raw.includes("10.30")) {
    return "10:30";
  }
  if (raw.includes("11:30") || raw.includes("11.30")) {
    return "11:30";
  }
  return null;
}

export function bookingSummary(
  parsed: ParsedRequest,
  time: string,
  name: string,
): {
  clinic: string;
  day: string;
  time: string;
  patientName: string;
  summary: string;
} {
  return {
    clinic: DEMO_CLINIC_NAME,
    day: parsed.day,
    time,
    patientName: name,
    summary: `${parsed.day} at ${time} at ${DEMO_CLINIC_NAME} (demo) for ${name}.`,
  };
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

const WEEKDAY_INDEX: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

export function nextAppointmentDate(day: string, time: string): Date {
  const [hours, minutes] = time.split(":").map((part) => Number(part));
  const targetWeekday = WEEKDAY_INDEX[day] ?? 6;
  const date = new Date();
  date.setSeconds(0, 0);
  date.setHours(hours || 10, minutes || 30, 0, 0);

  const delta = (targetWeekday - date.getDay() + 7) % 7;
  if (delta === 0 && date.getTime() <= Date.now()) {
    date.setDate(date.getDate() + 7);
  } else {
    date.setDate(date.getDate() + delta);
  }
  return date;
}

function icsStamp(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

export function buildIcs(booking: {
  clinic: string;
  day: string;
  time: string;
  patientName: string;
  summary: string;
}): string {
  const start = nextAppointmentDate(booking.day, booking.time);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const summary = `Appointment at ${booking.clinic} (demo)`;
  const description = booking.summary.replace(/\n/g, "\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CallMate//Demo Booking//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${booking.clinic} (demo)`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
