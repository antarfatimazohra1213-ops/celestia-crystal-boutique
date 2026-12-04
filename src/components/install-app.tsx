import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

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
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    const onDisplayMode = () => {
      if (standalone.matches) {
        onInstalled();
      }
    };
    if (standalone.matches) {
      setInstalled(true);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    standalone.addEventListener("change", onDisplayMode);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      standalone.removeEventListener("change", onDisplayMode);
    };
  }, []);

  if (prompt === null || installed) {
    return null;
  }

  const install = async () => {
    onInstall?.();
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") {
        setPrompt(null);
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
        <Download className="h-4 w-4 shrink-0 opacity-60" />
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
