// @ts-check
/**
 * Runs a student's Python inside a Web Worker with Pyodide (Python compiled to WebAssembly).
 * Pyodide is served from this site (/vendor/pyodide/), not from another website.
 *
 * Messages in:
 *   { type: "load", indexURL }
 *   { type: "run", mode: "script", code, stdin }
 *   { type: "run", mode: "tests", code, driver }   driver = Python test program (writes RESULT_FILE)
 * Messages out:
 *   { type: "loaded" } or { type: "load-error", error }
 *   { type: "stdout" | "stderr", text } while running
 *   { type: "done", ok, error?, lines? }
 */

/** @type {any} */
let pyodide = null;
const WORK = "/home/pyodide/work";
const RESULT_FILE = `${WORK}/result.txt`;

/** @param {any} msg */
const post = (msg) => self.postMessage(msg);

/** Makes a write handler that sends text to the page as it is printed. */
function streamTo(/** @type {"stdout" | "stderr"} */ type) {
  const decoder = new TextDecoder();
  return {
    /** @param {Uint8Array} buffer */
    write(buffer) {
      post({ type, text: decoder.decode(buffer, { stream: true }) });
      return buffer.length;
    },
  };
}

/** Shortens a Python error: keeps the part about the student's code, drops Pyodide's own lines. */
function cleanError(/** @type {string} */ message) {
  const lines = message.split("\n");
  const start = lines.findIndex((l) => l.includes('File "<exec>"') || l.includes('File "/home/pyodide/work'));
  const kept = start > 0 ? ["Traceback (most recent call last):", ...lines.slice(start)] : lines;
  return kept.join("\n").replace(/File "<exec>"/g, 'File "your code"').trim();
}

self.onmessage = async (event) => {
  const msg = event.data;

  if (msg.type === "load") {
    try {
      const mod = await import(`${msg.indexURL}pyodide.mjs`);
      pyodide = await mod.loadPyodide({ indexURL: msg.indexURL });
      pyodide.FS.mkdirTree(WORK);
      post({ type: "loaded" });
    } catch (err) {
      post({ type: "load-error", error: String(/** @type {Error} */ (err)?.message ?? err) });
    }
    return;
  }

  if (msg.type !== "run" || !pyodide) return;

  pyodide.setStdout(streamTo("stdout"));
  pyodide.setStderr(streamTo("stderr"));

  // The program reads the input text exactly as written, so input() and sys.stdin both work.
  const bytes = new TextEncoder().encode(String(msg.stdin ?? ""));
  let pos = 0;
  pyodide.setStdin({
    /** @param {Uint8Array} buffer */
    read(buffer) {
      const n = Math.min(buffer.length, bytes.length - pos);
      buffer.set(bytes.subarray(pos, pos + n));
      pos += n;
      return n; // 0 means the end of the input
    },
  });

  // Each run gets fresh globals, so names from an old run do not leak into the next one.
  const globals = pyodide.globals.get("dict")();
  try {
    if (msg.mode === "tests") {
      pyodide.FS.writeFile(`${WORK}/solution.py`, msg.code);
      try {
        pyodide.FS.unlink(RESULT_FILE);
      } catch {
        // No old result file. That is fine.
      }
      // Forget the old "solution" module, so the new code is loaded.
      await pyodide.runPythonAsync('import sys\nsys.modules.pop("solution", None)', { globals });
      await pyodide.runPythonAsync(msg.driver, { globals });
      const text = pyodide.FS.readFile(RESULT_FILE, { encoding: "utf8" });
      post({ type: "done", ok: true, lines: text.replace(/\n$/, "").split("\n") });
    } else {
      await pyodide.runPythonAsync(msg.code, { globals, filename: "<exec>" });
      post({ type: "done", ok: true });
    }
  } catch (err) {
    post({ type: "done", ok: false, error: cleanError(String(/** @type {Error} */ (err)?.message ?? err)) });
  } finally {
    globals.destroy();
  }
};
