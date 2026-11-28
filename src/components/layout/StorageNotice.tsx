"use client";
/**
 * Shows a short message if saved data was broken and had to be reset,
 * or if the browser does not let the site save data.
 */
import { useEffect, useState } from "react";
import { lastSaveFailed, useSaved, wasRecovered } from "@/storage/useSaved";

export function StorageNotice() {
  const data = useSaved(); // re-render after each change, so we can see save failures
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (wasRecovered()) {
      setMessage("Your saved progress could not be read, so it was reset. A copy of the old data was kept in this browser.");
    } else if (lastSaveFailed()) {
      setMessage("This browser did not let the site save your progress. Private mode or full storage can cause this.");
    }
  }, [data]);

  if (!message) return null;
  return (
    <div role="status" className="border-b border-line bg-card-2">
      <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-2 text-sm">
        <p className="flex-1">{message}</p>
        <button type="button" className="underline" onClick={() => setMessage(null)}>
          Close
        </button>
      </div>
    </div>
  );
}
