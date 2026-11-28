"use client";
/**
 * React access to saved data.
 *
 * One shared copy of the data lives in this module.
 * Components read it with useSaved() and change it with update().
 * Other open tabs of the site get the change through the "storage" event.
 */
import { useSyncExternalStore } from "react";
import { STORAGE_KEY, defaultData, type SavedData } from "./schema";
import { loadData, recordActivity, saveData, type StorageLike } from "./store";
import { today } from "@/lib/dates";

const listeners = new Set<() => void>();
let current: SavedData | null = null;
let recoveredFlag = false;
let saveFailed = false;
const serverSnapshot = defaultData();

function storage(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null; // Some privacy modes block localStorage.
  }
}

function ensureLoaded(): SavedData {
  if (current) return current;
  const s = storage();
  if (!s) {
    current = defaultData();
    return current;
  }
  const result = loadData(s);
  current = result.data;
  recoveredFlag = result.recovered;
  return current;
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      current = null; // Reload from storage on next read.
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Read the saved data. On the server (during the static build) this returns empty data. */
export function useSaved(): SavedData {
  return useSyncExternalStore(subscribe, ensureLoaded, () => serverSnapshot);
}

/** Change the saved data with a function that returns the new data. */
export function update(change: (data: SavedData) => SavedData, options: { activity?: boolean } = {}): void {
  let next = change(ensureLoaded());
  if (options.activity) next = recordActivity(next, today());
  if (next === current) return;
  current = next;
  const s = storage();
  saveFailed = s ? !saveData(s, next) : true;
  emit();
}

/** Replace all data, for example after an import or a reset. */
export function replaceAll(data: SavedData): void {
  update(() => data);
}

/** True if broken data was found at load time and a backup was kept. */
export function wasRecovered(): boolean {
  ensureLoaded();
  return recoveredFlag;
}

/** True if the last save did not work (storage full, blocked, or missing). */
export function lastSaveFailed(): boolean {
  return saveFailed;
}

/** True after the first render in the browser. Use it to avoid showing empty server data as real data. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
