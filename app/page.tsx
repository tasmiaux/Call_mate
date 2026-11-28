import { CallApp } from "@/components/CallApp";

export default function Home() {
  const voiceProvider = process.env.VOICE_PROVIDER || "browser";

  return <CallApp voiceProvider={voiceProvider} />;
}
