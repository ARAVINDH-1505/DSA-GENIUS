import type { Metadata } from "next";
import { SettingsForm } from "@/components/settings/SettingsForm";

export const metadata: Metadata = {
  title: "Settings",
  description: "Theme, motion, 3D, and backup of your saved data.",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
      <p className="mt-2 text-muted">Changes are saved at once, in this browser.</p>
      <SettingsForm />
    </div>
  );
}
