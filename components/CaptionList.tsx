"use client";

import { useEffect, useRef } from "react";
import type { CaptionLine, CaptionSpeaker } from "@/lib/callMachine";

const SPEAKER_LABEL: Record<CaptionSpeaker, string> = {
  agent: "CallMate agent",
  receptionist: "Receptionist",
  user: "You",
};

type CaptionListProps = {
  captions: CaptionLine[];
  speaking: CaptionSpeaker | null;
};

export function CaptionList({ captions, speaking }: CaptionListProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [captions.length, speaking]);

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto py-4">
      {captions.map((line, index) => (
        <article
          key={`${line.speaker}-${index}-${line.text}`}
          className="rounded-2xl bg-zinc-50 px-4 py-3"
        >
          <p className="text-xs font-medium tracking-wide text-zinc-400">
            {SPEAKER_LABEL[line.speaker]}
          </p>
          <p className="mt-1 text-base text-zinc-900">{line.text}</p>
          <p className="mt-1 text-sm text-zinc-500">{line.translation}</p>
        </article>
      ))}
      {speaking ? (
        <p className="flex items-center gap-2 px-1 text-sm text-zinc-500">
          <span className="bounce-dot h-1.5 w-1.5 rounded-full bg-zinc-500" />
          {SPEAKER_LABEL[speaking]} speaking...
        </p>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}
