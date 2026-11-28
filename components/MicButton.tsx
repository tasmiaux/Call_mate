type MicButtonProps = {
  listening: boolean;
  onClick: () => void;
  disabled?: boolean;
  size?: "md" | "sm";
  label?: string;
};

export function MicButton({
  listening,
  onClick,
  disabled = false,
  size = "md",
  label,
}: MicButtonProps) {
  const compact = size === "sm";
  const ariaLabel =
    label ?? (listening ? "Stop listening" : "Speak your request");

  return (
    <div
      className={`relative flex items-center justify-center ${
        compact ? "h-16 w-16" : "h-28 w-28"
      }`}
    >
      {listening ? (
        <span className="pulse-ring absolute inset-0 rounded-full bg-zinc-900/15" />
      ) : null}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={listening}
        aria-label={ariaLabel}
        className={`relative flex items-center justify-center rounded-full transition ${
          compact ? "h-14 w-14" : "h-24 w-24"
        } ${
          listening
            ? "bg-zinc-900 text-white"
            : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
        } disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={compact ? "h-6 w-6" : "h-9 w-9"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="9" y="3.5" width="6" height="11" rx="3" />
          <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0" />
          <path d="M12 17v3.5" />
        </svg>
      </button>
    </div>
  );
}
