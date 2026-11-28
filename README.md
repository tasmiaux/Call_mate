# Clinic Call

A voice-first agent that books clinic appointments by phone call for deaf and hard-of-hearing users in India.

## How to run

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000) in Chrome.

No API keys are needed to start the app.

## Optional environment variables

Copy `.env.example` to `.env` if you want to set these:

| Variable | Description |
| --- | --- |
| `LLM_API_KEY` | Placeholder for the LLM API key (`your_key_here`) |
| `SARVAM_API_KEY` | Placeholder for the Sarvam API key (`your_key_here`) |
| `VOICE_PROVIDER` | Voice provider; default is `browser` |
