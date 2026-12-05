import { describe, expect, it } from "vitest";
import { contentInput } from "@/lib/admin-schemas";
import { FAQ_DEFAULTS, resolveFaq } from "@/lib/faq-content";

describe("FAQ content overrides", () => {
  it("routes saved bilingual values to their corresponding question and answer", () => {
    const content = {
      "faq.q0": { en: "q-en", ar: "q-ar", visible: true },
      "faq.a0": { en: "a-en", ar: "a-ar", visible: true },
    };
    expect(resolveFaq(content, "en")[0]).toEqual({ q: "q-en", a: "a-en" });
    expect(resolveFaq(content, "ar")[0]).toEqual({ q: "q-ar", a: "a-ar" });
    expect(resolveFaq(content, "en")[1]?.q).toBe(FAQ_DEFAULTS[1]?.question.en);
  });
  it("keeps each language's defaults when its override is blank", () => {
    expect(resolveFaq({ "faq.q0": { en: "custom", ar: " ", visible: true } }, "ar")[0]?.q).toBe(FAQ_DEFAULTS[0]?.question.ar);
  });
  it("accepts existing FAQ keys without opening arbitrary content namespaces", () => {
    const item = { value_en: "value", value_ar: "قيمة", visible: true };
    expect(contentInput.safeParse([{ ...item, key: "faq.q0" }, { ...item, key: "faq.a5" }]).success).toBe(true);
    expect(contentInput.safeParse([{ ...item, key: "faq.q6" }]).success).toBe(false);
    expect(contentInput.safeParse([{ ...item, key: "auth.role" }]).success).toBe(false);
  });
});