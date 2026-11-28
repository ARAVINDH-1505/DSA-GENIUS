// @ts-check
/**
 * Runs a student's JavaScript inside a Web Worker.
 * A worker has no access to the page, and the page stops it if it takes too long.
 *
 * Message in:  { mode: "script" | "tests", code, stdin, signature?, cases? }
 * Messages out: { type: "stdout" | "stderr", text } while running, then
 *               { type: "done", ok, error?, lines? }
 */
import { formatArgs, runCases, toBrowserSource } from "./js-harness.mjs";

/** @param {any} msg */
const post = (msg) => self.postMessage(msg);

self.onmessage = async (event) => {
  const { mode, code, stdin, signature, cases } = event.data;

  // Send console output to the page.
  console.log = (...a) => post({ type: "stdout", text: `${formatArgs(a)}\n` });
  console.info = console.log;
  console.warn = (...a) => post({ type: "stderr", text: `${formatArgs(a)}\n` });
  console.error = console.warn;

  // readLine() gives the input box one line at a time.
  const inputLines = String(stdin ?? "").split(/\r?\n/);
  let next = 0;
  /** @type {any} */ (self).readLine = () => (next < inputLines.length ? inputLines[next++] : null);

  // Whole programs read input the Node.js way: readFileSync(0, "utf8").
  // The browser has no files, so that import is swapped for a small stand-in that returns the input text.
  /** @type {any} */ (self).__stdinText = String(stdin ?? "");
  /** @type {any} */ (self).process = { stdout: { write: (/** @type {unknown} */ s) => (post({ type: "stdout", text: String(s) }), true) } };
  const source = toBrowserSource(code);
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  try {
    const mod = await import(url);
    if (mode === "tests") {
      post({ type: "done", ok: true, lines: runCases(mod, signature, cases) });
    } else {
      post({ type: "done", ok: true });
    }
  } catch (err) {
    const e = /** @type {Error} */ (err);
    // Hide the long blob: address, so the message is easier to read.
    const text = `${e?.name ?? "Error"}: ${e?.message ?? String(err)}`.replace(/blob:[^\s)]+/g, "your code");
    post({ type: "done", ok: false, error: text });
  } finally {
    URL.revokeObjectURL(url);
  }
};
