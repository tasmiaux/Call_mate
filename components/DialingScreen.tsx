export function DialingScreen() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <p className="text-sm font-medium tracking-wide text-zinc-400">CallMate</p>
      <div className="mt-16 flex h-24 w-24 items-center justify-center rounded-full bg-zinc-100">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-9 w-9 text-zinc-900"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6.5 3.8h3.2l1 4.2-2 1.2a12.5 12.5 0 0 0 6.1 6.1l1.2-2 4.2 1v3.2a1.6 1.6 0 0 1-1.7 1.6A16.5 16.5 0 0 1 4.9 5.5 1.6 1.6 0 0 1 6.5 3.8Z" />
        </svg>
      </div>
      <div className="mt-8 flex items-center gap-1.5">
        <span className="bounce-dot h-2 w-2 rounded-full bg-zinc-900" />
        <span className="bounce-dot h-2 w-2 rounded-full bg-zinc-900 [animation-delay:0.15s]" />
        <span className="bounce-dot h-2 w-2 rounded-full bg-zinc-900 [animation-delay:0.3s]" />
      </div>
      <p className="mt-5 text-lg font-medium text-zinc-900">Dialing the clinic...</p>
      <p className="mt-2 text-sm text-zinc-500">Stay with us. Captions come next.</p>
    </div>
  );
}
