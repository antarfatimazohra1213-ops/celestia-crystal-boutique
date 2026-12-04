import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * The browser offers `beforeinstallprompt` once per session, and only while a
 * listener is attached, so the prompt is captured at module level: the menu
 * that shows it is mounted only while the hamburger drawer is open.
 */
let capturedPrompt: InstallPrompt | null = null;
let appInstalled = false;
const subscribers = new Set<() => void>();

function publish(): void {
  for (const notify of subscribers) {
    notify();
  }
}

if (typeof window !== "undefined") {
  const standalone = window.matchMedia("(display-mode: standalone)");
  const markInstalled = (): void => {
    appInstalled = true;
    capturedPrompt = null;
    publish();
  };
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    capturedPrompt = event as InstallPrompt;
    publish();
  });
  window.addEventListener("appinstalled", markInstalled);
  standalone.addEventListener("change", () => {
    if (standalone.matches) {
      markInstalled();
    }
  });
  if (standalone.matches) {
    appInstalled = true;
  }
}

/**
 * Opens the browser's PWA installation prompt. Renders nothing when the browser
 * has no installation to offer, or when the app is already installed.
 */
export function InstallAppButton({
  variant = "icon",
  onInstall,
}: {
  variant?: "icon" | "menu";
  onInstall?: () => void;
}) {
  const { t, lang } = useI18n();
  const [, refresh] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const notify = (): void => {
      refresh((n) => n + 1);
    };
    subscribers.add(notify);
    return () => {
      subscribers.delete(notify);
    };
  }, []);

  const prompt = capturedPrompt;
  if (prompt === null || appInstalled) {
    return null;
  }

  const install = async () => {
    onInstall?.();
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") {
        capturedPrompt = null;
        publish();
      }
    } finally {
      setBusy(false);
    }
  };

  if (variant === "menu") {
    const label = t.header.downloadApp;
    return (
      <button
        type="button"
        onClick={() => void install()}
        disabled={busy}
        aria-label={label}
        title={label}
        data-testid="button-install-app"
        className="mt-3 flex w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-start font-semibold text-[hsl(var(--wine))] transition hover:bg-secondary active:scale-[0.99] disabled:opacity-70"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-[hsl(var(--primary-foreground))]">
          <Download className="h-4 w-4" />
        </span>
        <span className="flex-1">{label}</span>
      </button>
    );
  }

  const label =
    lang === "ar"
      ? "ثبّت تطبيق سيليستيا"
      : busy
        ? "Opening Celestia installation"
        : "Install Celestia app";
  return (
    <button
      type="button"
      onClick={() => void install()}
      disabled={busy}
      aria-label={label}
      title={label}
      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border bg-card text-[hsl(var(--wine))] transition hover:bg-secondary active:scale-95"
      data-testid="button-install-app"
    >
      <Download className="h-[18px] w-[18px]" />
    </button>
  );
}
