import { readFileSync } from "node:fs";

// There is no count at the start: we read every word until the input ends.
const data = readFileSync(0, "utf8").split(/\s+/).filter(Boolean);
const out = [];
for (let i = 0; i + 1 < data.length; i += 2) {
  out.push(Number(data[i]) + Number(data[i + 1]));
}
if (out.length > 0) {
  console.log(out.join("\n")); // print everything at once
}
