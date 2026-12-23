"use client";

import { useEffect, useState } from "react";

export function useToast() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) {
      return;
    }

    const timer = window.setTimeout(() => setMessage(""), 2800);
    return () => window.clearTimeout(timer);
  }, [message]);

  return { message, showToast: setMessage };
}

export function Toast({ message }: { message: string }) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-pop fixed right-4 bottom-4 z-50 rounded-md bg-accent px-4 py-3 text-sm text-white shadow-lg"
    >
      {message}
    </div>
  );
}
