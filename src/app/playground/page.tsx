import type { Metadata } from "next";
import { CodeRunner } from "@/components/runner/CodeRunner";
import { PLAYGROUND_STARTERS } from "@/runner/starter";

export const metadata: Metadata = {
  title: "Playground",
  description: "Write and run small programs in Python and JavaScript in your browser.",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Playground</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Write a small program and run it. Python and JavaScript run inside your browser, so nothing is sent anywhere. The first
        Python run downloads about 13 MB, and then the browser keeps it. C and Java need a code-run server, which you can turn on in
        Settings.
      </p>
      <div className="mt-6">
        <CodeRunner storageKey="playground" languages={["python", "js", "c", "java"]} starters={PLAYGROUND_STARTERS} />
      </div>
    </div>
  );
}
