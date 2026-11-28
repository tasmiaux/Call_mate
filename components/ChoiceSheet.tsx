"use client";

import { useEffect, useRef, useState } from "react";
import { MicButton } from "@/components/MicButton";
import { PillButton } from "@/components/PillButton";
import type { ChoiceKind } from "@/lib/callMachine";
import { parseTimeChoice } from "@/lib/receptionistScript";
import {
  VoiceError,
  isSpeechRecognitionSupported,
  type VoiceProvider,
} from "@/lib/voice";

type ChoiceSheetProps = {
  kind: ChoiceKind;
  voice: VoiceProvider;
  onPickTime: (time: "10:30" | "11:30") => void;
  onSubmitName: (name: string) => void;
};

export function ChoiceSheet({
  kind,
  voice,
  onPickTime,
  onSubmitName,
}: ChoiceSheetProps) {
  const [typed, setTyped] = useState("");
  const [listening, setListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [useFallback, setUseFallback] = useState(
    () => !isSpeechRecognitionSupported(),
  );
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function startListening() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setListening(true);
    setLiveTranscript("");
    setErrorMessage("");

    try {
      const transcript = await voice.listen("en-IN", {
        signal: controller.signal,
        onInterim: (text) => setLiveTranscript(text),
      });
      setTyped(transcript);
      setLiveTranscript("");
      if (kind === "time") {
        const time = parseTimeChoice(transcript);
        if (time) {
          onPickTime(time);
          return;
        }
        setErrorMessage("Please choose 10:30 or 11:30.");
        setUseFallback(true);
      }
    } catch (error) {
      if (abortRef.current !== controller) {
        return;
      }
      if (error instanceof VoiceError && error.code === "cancelled") {
        return;
      }
      setUseFallback(true);
      setErrorMessage(
        error instanceof Error
          ? `${error.message} You can type instead.`
          : "Couldn’t hear that. Type instead.",
      );
    } finally {
      if (abortRef.current === controller) {
        setListening(false);
      }
    }
  }

  function handleMicClick() {
    if (listening) {
      abortRef.current?.abort();
      return;
    }
    void startListening();
  }

  function submitTyped() {
    if (kind === "time") {
      const time = parseTimeChoice(typed);
      if (!time) {
        setErrorMessage("Please choose 10:30 or 11:30.");
        return;
      }
      onPickTime(time);
      return;
    }
    if (typed.trim()) {
      onSubmitName(typed.trim());
    }
  }

  const canContinue =
    kind === "name" ? typed.trim().length > 0 : parseTimeChoice(typed) !== null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-0">
      <div className="pointer-events-auto rounded-t-[1.75rem] border border-zinc-200 bg-white px-5 pb-5 pt-4 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-200" />
        {kind === "time" ? (
          <>
            <h2 className="text-lg font-semibold text-zinc-900">Pick a time</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Saturday morning — 10:30 or 11:30?
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <PillButton variant="outline" onClick={() => onPickTime("10:30")}>
                10:30
              </PillButton>
              <PillButton variant="outline" onClick={() => onPickTime("11:30")}>
                11:30
              </PillButton>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-lg font-semibold text-zinc-900">Patient name</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Speak or type the name for this booking.
            </p>
          </>
        )}

        <div className="mt-4 flex flex-col items-center gap-3">
          <MicButton
            size="sm"
            listening={listening}
            onClick={handleMicClick}
            label={listening ? "Stop listening" : "Speak your answer"}
          />
          <p className="text-center text-sm text-zinc-500">
            {listening
              ? liveTranscript || "Listening…"
              : errorMessage || "Tap the mic, or type below."}
          </p>
          {useFallback || kind === "name" || typed ? (
            <input
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value);
                setErrorMessage("");
              }}
              placeholder={kind === "time" ? "ten thirty" : "Patient name"}
              className="w-full rounded-full border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400"
            />
          ) : (
            <input
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value);
                setErrorMessage("");
              }}
              placeholder={kind === "time" ? "Or type 10:30 or 11:30" : "Patient name"}
              className="w-full rounded-full border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400"
            />
          )}
          <PillButton onClick={submitTyped} disabled={!canContinue}>
            Continue
          </PillButton>
        </div>
      </div>
    </div>
  );
}
