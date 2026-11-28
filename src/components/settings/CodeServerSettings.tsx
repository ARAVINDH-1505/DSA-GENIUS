"use client";
/**
 * Settings for the optional code-run server (Judge0), used only for C and Java.
 * It is off by default. The text states only facts we could check in Judge0's own docs.
 */
import { useState } from "react";
import { listLanguages, pickLanguage, checkUrl } from "@/runner/judge0";
import { updateSettings } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";

export function CodeServerSettings() {
  const hydrated = useHydrated();
  const j = useSaved().settings.judge0;
  const [url, setUrl] = useState<string | null>(null);
  const [header, setHeader] = useState<string | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [testing, setTesting] = useState(false);

  const shownUrl = url ?? j.url;
  const shownHeader = header ?? j.authHeader;
  const shownKey = key ?? j.authValue;
  const urlError = shownUrl.trim() ? checkUrl(shownUrl) : null;

  const save = (patch: Partial<typeof j>) => update((d) => updateSettings(d, { judge0: { ...d.settings.judge0, ...patch } }));

  const test = async () => {
    setTesting(true);
    setMessage("");
    try {
      const list = await listLanguages({ url: shownUrl, authHeader: shownHeader, authValue: shownKey });
      const c = pickLanguage(list, "c");
      const java = pickLanguage(list, "java");
      setMessage(`Connected. The server lists ${list.length} languages. C: ${c?.name ?? "not found"}. Java: ${java?.name ?? "not found"}.`);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <section id="code-server" aria-labelledby="code-server-title" className="scroll-mt-24 rounded-2xl border border-line bg-card p-5">
      <h2 id="code-server-title" className="font-bold">
        Run C and Java on a code-run server (optional)
      </h2>
      <div className="mt-2 space-y-2 text-sm text-muted">
        <p>Python and JavaScript run inside your browser. C and Java cannot, so they need a code-run server. This site can use a Judge0 CE server. This option is off by default.</p>
        <p className="font-medium text-ink">When it is on, the code you run in C or Java is sent to the server address below.</p>
        <p>
          Judge0 CE is free, open-source software. You can run your own copy (it needs a Linux machine with Docker), or use a server
          that someone else runs. A server may ask for a key, may limit how many runs you can make, or may block requests from
          websites. Judge0&apos;s public documents do not list exact limits, so this site does not promise any. If a run fails, the error
          message will say what the server answered.
        </p>
      </div>

      <fieldset disabled={!hydrated} className="mt-4 space-y-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={j.enabled}
            onChange={(e) => save({ enabled: e.target.checked })}
            disabled={!j.url || !!checkUrl(j.url)}
          />
          Use a code-run server for C and Java
        </label>
        {!j.url && <p className="text-xs text-muted">Save a server address first. Then you can turn this on.</p>}

        <label className="block text-sm">
          <span className="font-medium">Server address</span>
          <input
            type="url"
            value={shownUrl}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-judge0-server.example"
            aria-invalid={urlError ? true : undefined}
            aria-describedby="code-server-url-err"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm"
          />
          <span id="code-server-url-err" className="mt-1 block text-xs text-s-changed">
            {urlError}
          </span>
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium">Key header name (only if the server needs one)</span>
            <input
              value={shownHeader}
              onChange={(e) => setHeader(e.target.value)}
              placeholder="X-Auth-Token"
              className="mt-1 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Key</span>
            <input
              type="password"
              value={shownKey}
              onChange={(e) => setKey(e.target.value)}
              autoComplete="off"
              className="mt-1 h-10 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm"
            />
          </label>
        </div>
        <p className="text-xs text-muted">The key is saved only in this browser. It is left out of backup files.</p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!shownUrl.trim() || !!urlError}
            onClick={() => {
              save({ url: shownUrl.trim(), authHeader: shownHeader.trim(), authValue: shownKey, enabled: j.enabled && !!shownUrl.trim() });
              setMessage("Saved.");
            }}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent disabled:opacity-40"
          >
            Save
          </button>
          <button
            type="button"
            disabled={!shownUrl.trim() || !!urlError || testing}
            onClick={test}
            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:bg-card-2 disabled:opacity-40"
          >
            {testing ? "Testing…" : "Test the connection"}
          </button>
          <button
            type="button"
            onClick={() => {
              save({ enabled: false, url: "", authHeader: "", authValue: "" });
              setUrl("");
              setHeader("");
              setKey("");
              setMessage("The server settings were removed.");
            }}
            className="rounded-lg border border-line px-4 py-2 text-sm hover:bg-card-2"
          >
            Remove
          </button>
        </div>
        <p role="status" className="text-sm">
          {message}
        </p>
      </fieldset>
    </section>
  );
}
