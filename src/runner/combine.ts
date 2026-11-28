/**
 * A code-run server takes one source file. These helpers join the student's code
 * and the test driver into one file for C and for Java.
 */
import type { Signature } from "@/content/lessonSchema";
import { cDriver, javaDriver } from "@/lib/algo/drivers";

/** C: the student's code first, then the driver (without its #include of the solution). */
export function combineC(studentCode: string, sig: Signature): string {
  return `${studentCode.trimEnd()}\n\n${cDriver(sig, null)}`;
}

const IMPORT_LINE = /^\s*import\s+[\w.*]+\s*;\s*$/;

/**
 * Java: the server runs a public class named Main, which is the driver.
 * The student's "public class Solution" becomes a plain "class Solution" in the same file,
 * and all import lines move to the top (Java needs them before any class).
 */
export function combineJava(studentCode: string, sig: Signature): string {
  const driver = javaDriver(sig);
  const imports = new Set<string>();
  const strip = (code: string) =>
    code
      .split(/\r?\n/)
      .filter((line) => {
        if (IMPORT_LINE.test(line)) {
          imports.add(line.trim());
          return false;
        }
        return true;
      })
      .join("\n");
  const student = strip(studentCode).replace(/\bpublic\s+(final\s+)?class\s+Solution\b/, "class Solution");
  const main = strip(driver);
  return `${[...imports].sort().join("\n")}\n\n${student.trim()}\n\n${main.trim()}\n`;
}
