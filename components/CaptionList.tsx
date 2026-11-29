"use client";

import { useEffect, useRef } from "react";
import type { CaptionLine, CaptionSpeaker } from "@/lib/callMachine";

const SPEAKER_LABEL: Record<CaptionSpeaker, string> = {
  agent: "CallMate (speaking for you)",
  receptionist: "Receptionist",
  user: "You",
};

const SPEAKING_LABEL: Record<CaptionSpeaker, string> = {
  agent: "CallMate is speaking...",
  receptionist: "Receptionist is speaking...",
  user: "You are speaking...",
};

// Receptionist on the left. You and CallMate (who speaks for you) on the right.
const STYLES: Record<
  CaptionSpeaker,
  {
    row: string;
    bubble: string;
    label: string;
    translation: string;
  }
> = {
  receptionist: {
    row: "justify-start",
    bubble: "rounded-2xl rounded-tl-sm bg-zinc-100 text-zinc-900",
    label: "text-zinc-500",
    translation: "text-zinc-500",
  },
  user: {
    row: "justify-end",
    bubble: "rounded-2xl rounded-tr-sm bg-zinc-900 text-white",
    label: "text-zinc-400",
    translation: "text-zinc-300",
  },
  agent: {
    row: "justify-end",
    bubble: "rounded-2xl rounded-tr-sm bg-emerald-100 text-emerald-950",
    label: "text-emerald-700",
    translation: "text-emerald-800/70",
  },
};

type CaptionListProps = {
  captions: CaptionLine[];
  speaking: CaptionSpeaker | null;
};

function sameText(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function CaptionList({ captions, speaking }: CaptionListProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [captions.length, speaking]);

  return (
    <div
      role="log"
      aria-live="polite"
      className="min-h-0 flex-1 space-y-3 overflow-y-auto px-1 py-4"
    >
      {captions.map((line, index) => {
        const style = STYLES[line.speaker];
        const showTranslation =
          line.translation && !sameText(line.translation, line.text);

        return (
          <div
            key={`${line.speaker}-${index}-${line.text}`}
            className={`flex ${style.row}`}
          >
            <article className={`max-w-[82%] px-4 py-3 ${style.bubble}`}>
              <p className={`text-xs font-medium tracking-wide ${style.label}`}>
                {SPEAKER_LABEL[line.speaker]}
              </p>
              <p className="mt-1 text-base leading-snug">{line.text}</p>
              {showTranslation ? (
                <p className={`mt-1 text-sm leading-snug ${style.translation}`}>
                  {line.translation}
                </p>
              ) : null}
            </article>
          </div>
        );
      })}
      {speaking ? (
        <div className={`flex ${STYLES[speaking].row}`}>
          <p className="flex items-center gap-2 px-1 text-sm text-zinc-500">
            <span className="bounce-dot h-1.5 w-1.5 rounded-full bg-zinc-500" />
            {SPEAKING_LABEL[speaking]}
          </p>
        </div>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}