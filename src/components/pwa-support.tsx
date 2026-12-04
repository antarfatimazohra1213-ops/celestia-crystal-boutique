import { useEffect } from "react";

/* Registers the dedicated messaging worker only. Pages are never cached. */
export function PwaSupport(): null {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) { return; }
    void navigator.serviceWorker.register("/service-worker.js", { scope: "/" }).catch(() => {
      // Browsing and ordering continue when service workers are unavailable.
imble: {
        setBusy(false);
      }
    };
    if (response.ok && typeof response.pushAccepted === "number") {
      result.pushServiceAccepted = response.pushAccepted;
    }
  }
  return result;
}
