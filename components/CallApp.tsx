"use client";

import { useMemo, useReducer } from "react";
import { BookedScreen } from "@/components/BookedScreen";
import { CallScreen } from "@/components/CallScreen";
import { DialingScreen } from "@/components/DialingScreen";
import { DoctorProfileScreen } from "@/components/DoctorProfileScreen";
import { RequestScreen } from "@/components/RequestScreen";
import { warmupSpeech, useDemoCall } from "@/components/useDemoCall";
import { callReducer, initialCallState } from "@/lib/callMachine";
import { createVoiceProvider } from "@/lib/voice";

type CallAppProps = {
  voiceProvider: string;
};

export function CallApp({ voiceProvider }: CallAppProps) {
  const [state, dispatch] = useReducer(callReducer, initialCallState);
  const voice = useMemo(
    () => createVoiceProvider(voiceProvider),
    [voiceProvider],
  );
  const speaking = useDemoCall(state, dispatch, voice);
  const inCall =
    state.phase === "receptionist_speaking" || state.phase === "user_choice";

  return (
    <div className="flex flex-1 justify-center px-5">
      <div className="flex w-full max-w-[420px] flex-1 flex-col">
        {state.phase === "profile" ? (
          <DoctorProfileScreen
            onBook={() =>
              dispatch({
                type: "open_request",
                text: "Dentist, Saturday morning",
              })
            }
          />
        ) : null}
        {state.phase === "request" ? (
          <RequestScreen
            requestText={state.requestText}
            voice={voice}
            onRequestChange={(text) => dispatch({ type: "set_request", text })}
            onCall={() => {
              warmupSpeech();
              dispatch({ type: "start_dialing" });
            }}
          />
        ) : null}
        {state.phase === "dialing" ? <DialingScreen /> : null}
        {inCall ? (
          <CallScreen
            state={state}
            voice={voice}
            speaking={speaking}
            onPickTime={(time) => dispatch({ type: "submit_time", time })}
            onSubmitName={(name) => dispatch({ type: "submit_name", name })}
          />
        ) : null}
        {state.phase === "booked" && state.booking ? (
          <BookedScreen
            booking={state.booking}
            onReset={() => {
              window.speechSynthesis?.cancel();
              dispatch({ type: "reset" });
            }}
          />
        ) : null}
      </div>
    </div>
  );
}