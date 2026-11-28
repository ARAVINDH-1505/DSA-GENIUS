/**
 * Code markers link animation steps to code lines.
 *
 * In a code file, a line can end with a comment like  "# @viz:extend"  or  "// @viz:extend".
 * The tracer then says point: "extend", and the visualiser highlights that line in every language.
 * Markers are removed before the code is shown to the student.
 */

const MARKER = /@viz:([a-z0-9-]+)/g;

/** Map of point name -> 1-based line number. If a point appears twice, the first line wins. */
export function findMarkers(code: string): Record<string, number> {
  const out: Record<string, number> = {};
  code.split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(MARKER)) {
      const name = m[1]!;
      if (!(name in out)) out[name] = i + 1;
    }
  });
  return out;
}

/** Removes markers. If a comment holds only markers, the whole comment is removed. */
export function stripMarkers(code: string): string {
  return code
    .split(/\r?\n/)
    .map((line) => {
      // A comment that contains only markers: remove the comment sign too.
      let out = line.replace(/\s*(\/\/|#)(\s*@viz:[a-z0-9-]+)+\s*$/, "");
      // A marker after real comment text: remove just the marker.
      out = out.replace(/\s+@viz:[a-z0-9-]+/g, "");
      return out.replace(/\s+$/, "");
    })
    .join("\n");
}
