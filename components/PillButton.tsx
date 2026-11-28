import type { ReactNode } from "react";

type PillButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  variant?: "solid" | "outline";
};

export function PillButton({
  children,
  onClick,
  disabled = false,
  type = "button",
  variant = "solid",
}: PillButtonProps) {
  const styles =
    variant === "outline"
      ? "w-full rounded-full border border-zinc-200 bg-white px-5 py-3.5 text-base font-medium text-zinc-900 transition enabled:hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-35"
      : "w-full rounded-full bg-zinc-900 px-5 py-3.5 text-base font-medium text-white transition enabled:hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={styles}
    >
      {children}
    </button>
  );
}
