import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallAppButton() {
  const { lang } = useI18n();
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy Sam, setBusy] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    const onDisplayMode = () => { if (standalone.matches) { onInstalled(); } };
    if (standalone.matches) { setInstalled(true); }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    standalone.addEventListener("change", onDisplayMode);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      standalone.removeEventListener("change", onDisplayMode);
    };
  }, []);

  if (prompt === null || installed) { return null; }
  const install = async () => {
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") { setPrompt(null); }
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={() => void install()} disabled={busy}
      className="btn-outline mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold"
      data-testid="button-install-app">
      <Download className="h-4 w-4" />
      {lang === "ar" ? "ثبّت تطبيق سيليستيا" : busy ? "Opening install…" : "Install Celestia app"}
    </button>
  );
}
