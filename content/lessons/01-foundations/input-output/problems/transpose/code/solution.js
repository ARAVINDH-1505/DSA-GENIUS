import { readFileSync } from "node:fs";

const data = readFileSync(0, "utf8").split(/\s+/).filter(Boolean);
const r = Number(data[0]);
const c = Number(data[1]);
if (r > 0 && c > 0) {
  const out = [];
  for (let j = 0; j < c; j++) { // each input column becomes an output row
    const row = [];
    for (let i = 0; i < r; i++) {
      row.push(data[2 + i * c + j]); // the value at row i, column j
    }
    out.push(row.join(" "));
  }
  console.log(out.join("\n"));
}
