# CallMate

**Voice-first appointment booking for people who can't use a phone call.**

Many clinics in India only take bookings over a phone call. A deaf, hard-of-hearing, or non-speaking person can't use that, so they ask a family member to call (who then hears private health details) or skip the visit. CallMate makes the call for them.

Built for the Scaler × Wispr Flow "India Runs on Voice" hackathon. Theme: **Healthcare access**.

## What it does

1. The user finds a clinic and taps **Book Now**.
2. They say what they need, for example "Dentist, Saturday morning" (or type it).
3. CallMate "calls" the clinic and speaks to the receptionist in Hindi.
4. The user reads the call live as **WhatsApp-style chat bubbles**, with an English translation under each line.
5. When the receptionist asks a question ("10:30 or 11:30?", "Patient's name?"), the user answers by **voice, one tap, or typing**, and CallMate speaks that answer aloud for them.
6. The user gets the result as text: day, time, clinic, and a calendar file.

Every sound has a visual twin, so nothing important is audio-only.

## Run it

You need Docker Desktop (or Docker with Compose).

```bash

git clone [https://github.com/tasmiaux/Call_mate.git](https://github.com/tasmiaux/Call_mate.git)

cd Call_mate

docker compose up --build

```

Then open **[http://localhost:3000](http://localhost:3000**)** in **Google Chrome**.

- **No API keys are needed.** The app starts and works without a `.env` file.
- The microphone works on `localhost`. Allow mic access when Chrome asks. If speech recognition fails, every step also works by tap or typing.
- To develop without Docker: `npm install`, then `npm run dev`.

## Demo mode (please read)

This is a prototype, so some parts are simulated, and we say so plainly:

- **The clinic is simulated.** The receptionist is a scripted demo ("Seva Care Clinic"), not a real phone call. The doctor, clinic, reviews and map are demo data.
- **The user's voice input is real.** Speech recognition and speech output use the browser's built-in voice features, so no keys or accounts are needed.
- **The receptionist speaks Hindi in the demo.** Browsers don't ship a Kannada voice. A regional voice provider would cover Kannada and mixed Kannada-Hindi speech in the full product.
- **The WhatsApp confirmation is not sent.** The receptionist says it, but no message goes out. It's on the roadmap.

## Tech

- Next.js (App Router), TypeScript, Tailwind CSS
- One state machine `lib/callMachine.ts`) drives the screens
- A scripted call `lib/receptionistScript.ts`) with separate caption text and spoken text per line
- A voice layer `lib/voice.ts`) with a browser provider and a place to add others
- Docker Compose, a single service on port 3000

## Environment variables (all optional)

See `.env.example`. The app starts without any of them.

| Variable | Purpose |

|---|---|

| `VOICE_PROVIDER` | Voice provider to use. Defaults to `browser`. |

| `LLM_API_KEY` | Reserved for a future AI-generated agent. Not used yet. |

| `SARVAM_API_KEY` | Reserved for a future Indian-language voice provider. Not used yet. |

## Roadmap

- Real outbound phone calls with live transcription of the receptionist
- Kannada and mixed-language speech through a regional voice provider
- Real WhatsApp confirmations
- Other phone-only bookings: salons, government offices, bank branches, repair shops

## Credits

- Demo doctor photo: Ocho Artex Media on Unsplash.

