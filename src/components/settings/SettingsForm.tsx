"use client";
/**
 * Settings: theme, motion, 3D, animation speed, code language, the optional code-run server,
 * and data backup (export, import, reset).
 */
import { useRef, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import type { Settings } from "@/storage/schema";
import { defaultData } from "@/storage/schema";
import { exportData, importData, updateSettings } from "@/storage/store";
import { replaceAll, update, useHydrated, useSaved } from "@/storage/useSaved";
import { today } from "@/lib/dates";

type Option<V extends string> = { value: V; label: string; hint?: string };

function RadioGroup<V extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  disabled,
}: {
  name: string;
  legend: string;
  value: V;
  options: Option<V>[];
  onChange: (v: V) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="rounded-2xl border border-line bg-card p-5" disabled={disabled}>
      <legend className="px-1 font-bold">{legend}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded-xl border p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
              value === o.value ? "border-accent bg-card-2" : "border-line hover:border-accent"
            }`}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="mr-2" />
            <span className="font-medium">{o.label}</span>
            {o.hint && <span className="mt-1 block text-sm text-muted">{o.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SettingsForm() {
  const hydrated = useHydrated();
  const data = useSaved();
  const s = data.settings;
  const set = (patch: Partial<Settings>) => update((d) => updateSettings(d, patch));
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const onExport = () => {
    const blob = new Blob([exportData(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dsa-genius-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Backup file made. Keep it somewhere safe.");
  };

  const onImport = async (file: File) => {
    if (file.size > 5_000_000) {
      setMessage("This file is too big to be a DSA Genius backup.");
      return;
    }
    const result = importData(await file.text());
    if (result.ok) {
      replaceAll(result.data);
      setMessage("Your backup was loaded.");
    } else {
      setMessage(result.error);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      <RadioGroup
        name="theme"
        legend="Theme"
        value={s.theme}
        disabled={!hydrated}
        onChange={(theme) => set({ theme })}
        options={[
          { value: "system", label: "Same as device" },
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
      <RadioGroup
        name="motion"
        legend="Motion"
        value={s.motion}
        disabled={!hydrated}
        onChange={(motion) => set({ motion })}
        options={[
          { value: "system", label: "Same as device" },
          { value: "full", label: "Full motion" },
          { value: "reduced", label: "Reduced motion", hint: "Items change place without moving across the screen." },
        ]}
      />
      <RadioGroup
        name="use3D"
        legend="3D pictures"
        value={s.use3D}
        disabled={!hydrated}
        onChange={(use3D) => set({ use3D })}
        options={[
          { value: "auto", label: "Automatic", hint: "Use 3D only if this device looks strong enough." },
          { value: "on", label: "Always 3D" },
          { value: "off", label: "Always 2D", hint: "Faster on old phones and slow connections." },
        ]}
      />

      <fieldset className="rounded-2xl border border-line bg-card p-5" disabled={!hydrated}>
        <legend className="px-1 font-bold">Animation and code</legend>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium">Default animation speed</span>
            <select
              value={String(s.speed)}
              onChange={(e) => set({ speed: Number(e.target.value) })}
              className="mt-1 block h-11 w-full rounded-xl border border-line bg-bg px-3"
            >
              {[0.25, 0.5, 1, 1.5, 2, 4].map((v) => (
                <option key={v} value={v}>
                  {v}×{v === 1 ? " (normal)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium">Code language to show first</span>
            <select
              value={s.codeLanguage}
              onChange={(e) => set({ codeLanguage: e.target.value as Settings["codeLanguage"] })}
              className="mt-1 block h-11 w-full rounded-xl border border-line bg-bg px-3"
            >
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="c">C</option>
            </select>
          </label>
        </div>
        <p className="mt-3 text-sm text-muted">These settings are used by the visualiser, which arrives in Stage 3.</p>
      </fieldset>

      <fieldset className="rounded-2xl border border-line bg-card p-5" disabled>
        <legend className="px-1 font-bold">Run C and Java code online (optional)</legend>
        <p className="mt-2 text-sm text-muted">
          Python and JavaScript will run inside your browser. C and Java need a code-run server. This option will let you
          connect to a Judge0 server. It is off by default. When it is on, your code is sent to that server. Public servers
          limit how many runs you can make, and a run can fail. This option arrives in Stage 4.
        </p>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.judge0.enabled} readOnly /> Use a code-run server
        </label>
      </fieldset>

      <section aria-labelledby="data-title" className="rounded-2xl border border-line bg-card p-5">
        <h2 id="data-title" className="font-bold">
          Your data
        </h2>
        <p className="mt-2 text-sm text-muted">
          Your progress, notes, and bookmarks are saved only in this browser. Make a backup file to keep them safe, or to move
          them to another device.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExport}
            disabled={!hydrated}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-on-accent hover:opacity-90"
          >
            <Download size={16} aria-hidden /> Make a backup file
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={!hydrated}
            className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 font-semibold hover:bg-card-2"
          >
            <Upload size={16} aria-hidden /> Load a backup file
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onImport(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            disabled={!hydrated}
            className="inline-flex items-center gap-2 rounded-xl border border-s-changed px-4 py-2.5 font-semibold text-s-changed hover:bg-card-2"
          >
            <Trash2 size={16} aria-hidden /> Delete all my data
          </button>
        </div>

        {confirmReset && (
          <div role="alertdialog" aria-labelledby="reset-q" className="mt-4 rounded-xl border border-s-changed p-4">
            <p id="reset-q" className="font-semibold">
              Delete all progress, notes, bookmarks, and settings in this browser? This cannot be undone.
            </p>
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  replaceAll(defaultData());
                  setConfirmReset(false);
                  setMessage("All data in this browser was deleted.");
                }}
                className="rounded-lg bg-s-changed px-4 py-2 font-semibold text-on-accent"
              >
                Yes, delete everything
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="rounded-lg border border-line px-4 py-2">
                No, keep my data
              </button>
            </div>
          </div>
        )}

        <p className="mt-3 text-sm" role="status">
          {message}
        </p>
      </section>
    </div>
  );
}
