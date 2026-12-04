/// <reference lib="webworker" />

/** @type {ServiceWorkerGlobalScope} */
const worker = self;

worker.addEventListener("push", (event) => {
  const payload = new URLSearchParams(event.data?.text() ?? "");
  const title = payload.get("title") ?? "Celestia";
  const requestedTarget = payload.get("url") ?? "/notifications";
  const candidate = new URL(requestedTarget, worker.location.origin);
  const adminTarget = candidate.origin === worker.location.origin && candidate.pathname.startsWith("/admin");
  const customerTarget = candidate.origin === worker.location.origin && ["/order-tracking", "/notifications"].includes(candidate.pathname);
  const target = adminTarget || customerTarget ? candidate : new URL("/notifications", worker.location.origin);

  event.waitUntil((async () => {
    await worker.registration.showNotification(title, {
      body: payload.get("body") ?? "",
      icon: "/icons/icon-192.png",
      badge: "/icons/favicon-32.png",
      tag: payload.get("tag") ?? "celestia-order",
      data: target.href,
      renotify: false,
    });
    const clients = await worker.clients.matchAll({ type: "window", includeUncontrolled: true });
    clients.forEach((client) => client.postMessage({ type: "celestia-notification" }));
  })());
});

worker.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = typeof event.notification.data === "string" ? event.notification.data : "/notifications";
  const candidate = new URL(raw, worker.location.origin);
  const adminTarget = candidate.origin === worker.location.origin && candidate.pathname.startsWith("/admin");
  const customerTarget = candidate.origin === worker.location.origin && ["/order-tracking", "/notifications"].includes(candidate.pathname);
  const target = adminTarget || customerTarget ? candidate : new URL("/notifications", worker.location.origin);
  event.waitUntil((async () => {
    const clients = await worker.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = clients.find((client) => new URL(client.url).origin === worker.location.origin);
    if (existing) {
      await existing.navigate(target.href);
      await existing.focus();
      return;
    }
    await worker.clients.openWindow(target.href);
  })());
});
