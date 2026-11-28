"use client";

import { CaptionList } from "@/components/CaptionList";
import { ChoiceSheet } from "@/components/ChoiceSheet";
import type {
  CallState,
  CaptionSpeaker,
  ChoiceKind,
} from "@/lib/callMachine";
import type { VoiceProvider } from "@/lib/voice";

type CallScreenProps = {
  state: CallState;
  voice: VoiceProvider;
  speaking: CaptionSpeaker | null;
  onPickTime: (time: "10:30" | "11:30") => void;
  onSubmitName: (name: string) => void;
};

export function CallScreen({
  state,
  voice,
  speaking,
  onPickTime,
  onSubmitName,
}: CallScreenProps) {
  const choiceKind: ChoiceKind | null =
    state.phase === "user_choice" ? state.choiceKind : null;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col pt-4">
      <header className="text-center">
        <h1 className="text-lg font-semibold text-zinc-900">CallMate</h1>
        <p className="mt-1 text-xs font-medium tracking-wide text-zinc-400">
          Demo call with a simulated clinic
        </p>
      </header>

      {state.onHold ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <span className="spin-slow h-10 w-10 rounded-full border-[3px] border-zinc-200 border-t-zinc-900" />
          <p className="mt-6 text-xl font-semibold text-zinc-900">On hold...</p>
          <p className="mt-2 text-sm text-zinc-500">
            The receptionist will be back in a moment.
          </p>
        </div>
      ) : (
        <CaptionList captions={state.captions} speaking={speaking} />
      )}

      {choiceKind ? (
        <div className="h-[22rem] shrink-0" aria-hidden="true" />
      ) : null}

      {choiceKind ? (
        <ChoiceSheet
          kind={choiceKind}
          voice={voice}
          onPickTime={onPickTime}
          onSubmitName={onSubmitName}
        />
      ) : null}
    </div>
  );
}
