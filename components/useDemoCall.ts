"use client";

import { useEffect, useState, type Dispatch } from "react";
import type { CallAction, CallState, CaptionSpeaker } from "@/lib/callMachine";
import {
  agentChosenTime,
  agentGreeting,
  agentSpeakName,
  bookingSummary,
  parseRequest,
  receptionistAskName,
  receptionistConfirm,
  receptionistHold,
  receptionistTimeQuestion,
  sleep,
  type ScriptLine,
} from "@/lib/receptionistScript";
import {
  resolveSpeakLang,
  waitForVoices,
  type VoiceProvider,
} from "@/lib/voice";

export function useDemoCall(
  state: CallState,
  dispatch: Dispatch<CallAction>,
  voice: VoiceProvider,
) {
  const [speaking, setSpeaking] = useState<CaptionSpeaker | null>(null);

  useEffect(() => {
    if (state.phase !== "dialing") {
      return;
    }
    const timer = window.setTimeout(() => {
      dispatch({ type: "begin_call" });
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [state.phase, dispatch]);

  useEffect(() => {
    if (state.scriptStep !== "opening") {
      return;
    }

    let cancelled = false;
    const parsed = parseRequest(state.requestText);

    async function play(line: ScriptLine) {
      if (cancelled) {
        return;
      }
      dispatch({
        type: "add_caption",
        speaker: line.speaker,
        text: line.text,
        translation: line.translation,
      });
      setSpeaking(line.speaker);
      try {
        await voice.speak(line.text, resolveSpeakLang(line.lang));
      } catch {
        await sleep(Math.min(4000, Math.max(1100, line.text.length * 45)));
      }
      if (!cancelled) {
        setSpeaking(null);
      }
    }

    (async () => {
      await waitForVoices();
      await play(agentGreeting(parsed));
      await play(receptionistTimeQuestion(parsed));
      if (!cancelled) {
        dispatch({ type: "start_choice", kind: "time" });
      }
    })();

    return () => {
      cancelled = true;
      setSpeaking(null);
      window.speechSynthesis?.cancel();
    };
  }, [state.scriptStep, state.requestText, dispatch, voice]);

  useEffect(() => {
    if (state.scriptStep !== "after_time") {
      return;
    }

    let cancelled = false;
    const parsed = parseRequest(state.requestText);
    const time = state.chosenTime;

    async function play(line: ScriptLine) {
      if (cancelled) {
        return;
      }
      dispatch({
        type: "add_caption",
        speaker: line.speaker,
        text: line.text,
        translation: line.translation,
      });
      setSpeaking(line.speaker);
      try {
        await voice.speak(line.text, resolveSpeakLang(line.lang));
      } catch {
        await sleep(Math.min(4000, Math.max(1100, line.text.length * 45)));
      }
      if (!cancelled) {
        setSpeaking(null);
      }
    }

    (async () => {
      await play(agentChosenTime(time));
      await play(receptionistHold());
      if (cancelled) {
        return;
      }
      dispatch({ type: "set_hold", value: true });
      await sleep(2000);
      if (cancelled) {
        return;
      }
      dispatch({ type: "set_hold", value: false });
      await play(receptionistAskName());
      if (!cancelled) {
        dispatch({ type: "start_choice", kind: "name" });
      }
    })();

    return () => {
      cancelled = true;
      setSpeaking(null);
      window.speechSynthesis?.cancel();
    };
  }, [state.scriptStep, state.requestText, state.chosenTime, dispatch, voice]);

  useEffect(() => {
    if (state.scriptStep !== "after_name") {
      return;
    }

    let cancelled = false;
    const parsed = parseRequest(state.requestText);
    const time = state.chosenTime;
    const name = state.patientName;

    async function play(line: ScriptLine) {
      if (cancelled) {
        return;
      }
      dispatch({
        type: "add_caption",
        speaker: line.speaker,
        text: line.text,
        translation: line.translation,
      });
      setSpeaking(line.speaker);
      try {
        await voice.speak(line.text, resolveSpeakLang(line.lang));
      } catch {
        await sleep(Math.min(4000, Math.max(1100, line.text.length * 45)));
      }
      if (!cancelled) {
        setSpeaking(null);
      }
    }

    (async () => {
      await play(agentSpeakName(name));
      await play(receptionistConfirm(parsed, time, name));
      if (!cancelled) {
        dispatch({
          type: "set_booking",
          booking: bookingSummary(parsed, time, name),
        });
      }
    })();

    return () => {
      cancelled = true;
      setSpeaking(null);
      window.speechSynthesis?.cancel();
    };
  }, [
    state.scriptStep,
    state.requestText,
    state.chosenTime,
    state.patientName,
    dispatch,
    voice,
  ]);

  return speaking;
}

export function warmupSpeech() {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return;
  }
  window.speechSynthesis.getVoices();
}
