import { it, expect } from "vitest";
import { generateVAPIDKeys, generateRequestDetails } from "web-push";
import { createECDH, randomBytes } from "node:crypto";

it("creates a real encrypted Web Push request with VAPID authorization", () => {
  const vapid = generateVAPIDKeys();
  const browser = createECDH("prime256v1"); browser.generateKeys();
  const request = generateRequestDetails({ endpoint: "https://fcm.googleapis.com/fcm/send/test", keys: { p256dh: browser.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") } }, "title=Celestia&body=Private+order+alert", { vapidDetails: { subject: "mailto:admin@example.com", ...vapid }, TTL: 86400 });
  expect(request.headers["Content-Encoding"]).toBe("aes128gcm");
  expect(request.headers["Authorization"]).toMatch(/^vapid /);
  expect(request.headers["TTL"]).toBe(86400);
  expect(request.body?.toString()).not.toContain("Private+order+alert");
  expect(request.body?.length).toBeGreaterThan(0);
});