"use client";

import { useEffect, useRef, useState } from "react";
import { MicButton } from "@/components/MicButton";
import { PillButton } from "@/components/PillButton";
import {
  VoiceError,
  isSpeechRecognitionSupported,
  type VoiceProvider,
} from "@/lib/voice";

type SpeechUiState = "idle" | "listening" | "got_result" | "error";

type RequestScreenProps = {
  requestText: string;
  voice: VoiceProvider;
  onRequestChange: (text: string) => void;
  onCall: () => void;
};

export function RequestScreen({
  requestText,
  voice,
  onRequestChange,
  onCall,
}: RequestScreenProps) {
  const [speechState, setSpeechState] = useState<SpeechUiState>("idle");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [useFallback, setUseFallback] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!isSpeechRecognitionSupported()) {
      setUseFallback(true);
      setSpeechState("error");
      setErrorMessage("Voice input isn’t available here. Type your request instead.");
    }
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function startListening() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSpeechState("listening");
    setLiveTranscript("");
    setErrorMessage("");

    try {
      const transcript = await voice.listen("en-IN", {
        signal: controller.signal,
        onInterim: (text) => setLiveTranscript(text),
      });
      onRequestChange(transcript);
      setLiveTranscript(transcript);
      setSpeechState("got_result");
    } catch (error) {
      if (abortRef.current !== controller) {
        return;
      }
      if (error instanceof VoiceError && error.code === "cancelled") {
        setSpeechState(requestText ? "got_result" : "idle");
        return;
      }
      setUseFallback(true);
      setSpeechState("error");
      setErrorMessage(
        error instanceof Error
          ? `${error.message} You can type your request instead.`
          : "Couldn’t hear that. Type your request instead.",
      );
    }
  }

  function stopListening() {
    abortRef.current?.abort();
  }

  function handleMicClick() {
    if (speechState === "listening") {
      stopListening();
      return;
    }
    void startListening();
  }

  const displayedText =
    speechState === "listening" ? liveTranscript : requestText;
  const canCall = requestText.trim().length > 0;

  return (
    <div className="flex flex-1 flex-col">
      <header className="pt-4 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          CallMate
        </h1>
        <p className="mt-3 text-base text-zinc-500">
          Speak your request. We&apos;ll make the call.
        </p>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <MicButton listening={speechState === "listening"} onClick={handleMicClick} />

        <p className="text-sm text-zinc-500">
          {speechState === "idle"
            ? "Tap the mic and say something like “Dentist, Saturday morning”."
            : null}
          {speechState === "listening" ? "Listening…" : null}
          {speechState === "got_result" ? "Got it. You can speak again to change this." : null}
          {speechState === "error" ? errorMessage : null}
        </p>

        {displayedText ? (
          <div className="w-full rounded-2xl bg-zinc-50 px-4 py-3 text-left text-base text-zinc-800">
            {displayedText}
          </div>
        ) : null}

        {useFallback ? (
          <label className="flex w-full flex-col gap-2 text-left">
            <span className="text-sm text-zinc-500">Your request</span>
            <input
              value={requestText}
              onChange={(event) => {
                onRequestChange(event.target.value);
                if (event.target.value.trim()) {
                  setSpeechState("got_result");
                }
              }}
              placeholder="Dentist, Saturday morning"
              className="w-full rounded-full border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400"
            />
          </label>
        ) : null}
      </div>

      <div className="pb-4 pt-6">
        <PillButton onClick={onCall} disabled={!canCall}>
          Call the clinic
        </PillButton>
      </div>
    </div>
  );
}
