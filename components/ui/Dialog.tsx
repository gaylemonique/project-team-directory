"use client";

import { useLayoutEffect, useRef } from "react";

type DialogProps = {
  labelledBy: string;
  onClose: () => void;
  size?: "md" | "lg";
  children: React.ReactNode;
};

/** Native modal dialog: traps focus, closes on Escape, and restores focus. */
export function Dialog({
  labelledBy,
  onClose,
  size = "md",
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      className="overlay-backdrop fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-end justify-center bg-foreground/40 p-4 text-foreground sm:items-center"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        // Chrome force-closes on a repeated Escape even when `cancel` is
        // prevented, which would hide the dialog while its state stays open.
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
    >
      <div
        className={[
          "animate-scale-in max-h-full w-full overflow-y-auto rounded-lg border border-border bg-surface p-5",
          size === "lg" ? "max-w-lg" : "max-w-md",
        ].join(" ")}
      >
        {children}
      </div>
    </dialog>
  );
}

export function DialogError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-4 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger"
    >
      {message}
    </p>
  );
}
