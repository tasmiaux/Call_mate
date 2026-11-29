export type CallPhase =
  | "profile"
  | "request"
  | "dialing"
  | "receptionist_speaking"
  | "user_choice"
  | "booked";

export type ScriptStep =
  | "idle"
  | "opening"
  | "await_time"
  | "after_time"
  | "await_name"
  | "after_name"
  | "done";

export type ChoiceKind = "time" | "name";

export type CaptionSpeaker = "agent" | "receptionist" | "user";

export type CaptionLine = {
  speaker: CaptionSpeaker;
  text: string;
  translation: string;
};

export type BookingResult = {
  clinic: string;
  day: string;
  time: string;
  patientName: string;
  summary: string;
} | null;

export type CallState = {
  phase: CallPhase;
  scriptStep: ScriptStep;
  requestText: string;
  captions: CaptionLine[];
  booking: BookingResult;
  chosenTime: string;
  patientName: string;
  choiceKind: ChoiceKind | null;
  onHold: boolean;
};

export const initialCallState: CallState = {
  phase: "profile",
  scriptStep: "idle",
  requestText: "",
  captions: [],
  booking: null,
  chosenTime: "",
  patientName: "",
  choiceKind: null,
  onHold: false,
};

export type CallAction =
  | { type: "open_request"; text: string }
  | { type: "set_request"; text: string }
  | { type: "start_dialing" }
  | { type: "begin_call" }
  | {
      type: "add_caption";
      speaker: CaptionSpeaker;
      text: string;
      translation: string;
    }
  | { type: "start_choice"; kind: ChoiceKind }
  | { type: "submit_time"; time: string }
  | { type: "submit_name"; name: string }
  | { type: "set_hold"; value: boolean }
  | { type: "set_booking"; booking: NonNullable<BookingResult> }
  | { type: "reset" };

export function callReducer(state: CallState, action: CallAction): CallState {
  switch (action.type) {
    case "open_request":
      if (state.phase !== "profile") {
        return state;
      }
      return { ...state, phase: "request", requestText: action.text };
    case "set_request":
      return { ...state, requestText: action.text };
    case "start_dialing": {
      const requestText = state.requestText.trim();
      if (!requestText || state.phase !== "request") {
        return state;
      }
      return {
        ...initialCallState,
        requestText,
        phase: "dialing",
      };
    }
    case "begin_call":
      if (state.phase !== "dialing") {
        return state;
      }
      return {
        ...state,
        phase: "receptionist_speaking",
        scriptStep: "opening",
      };
    case "add_caption":
      return {
        ...state,
        captions: [
          ...state.captions,
          {
            speaker: action.speaker,
            text: action.text,
            translation: action.translation,
          },
        ],
      };
    case "start_choice":
      if (state.phase !== "receptionist_speaking") {
        return state;
      }
      return {
        ...state,
        phase: "user_choice",
        choiceKind: action.kind,
        scriptStep: action.kind === "time" ? "await_time" : "await_name",
      };
    case "submit_time": {
      if (state.phase !== "user_choice" || state.choiceKind !== "time") {
        return state;
      }
      return {
        ...state,
        chosenTime: action.time,
        choiceKind: null,
        phase: "receptionist_speaking",
        scriptStep: "after_time",
        captions: [
          ...state.captions,
          {
            speaker: "user",
            text: action.time,
            translation: action.time,
          },
        ],
      };
    }
    case "submit_name": {
      const name = action.name.trim();
      if (
        !name ||
        state.phase !== "user_choice" ||
        state.choiceKind !== "name"
      ) {
        return state;
      }
      return {
        ...state,
        patientName: name,
        choiceKind: null,
        phase: "receptionist_speaking",
        scriptStep: "after_name",
        captions: [
          ...state.captions,
          {
            speaker: "user",
            text: name,
            translation: name,
          },
        ],
      };
    }
    case "set_hold":
      return { ...state, onHold: action.value };
    case "set_booking":
      return {
        ...state,
        phase: "booked",
        scriptStep: "done",
        onHold: false,
        booking: action.booking,
      };
    case "reset":
      return initialCallState;
    default:
      return state;
  }
}