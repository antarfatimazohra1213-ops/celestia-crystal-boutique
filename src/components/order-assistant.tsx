import { useState } from "react";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function OrderAssistant({ reference, token }: { reference: string; token: string }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const ask = async () => {
    const clean = question.trim();
    if (!clean || busy) {
      return;
    }
    setBusy(true);
    setError("");
    setAnswer("");
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(reference)}/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Order-Access-Token": token },
        body: JSON.stringify({ question: clean }),
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("assistant_unavailable");
      }
      if (response.body === null) {
        setAnswer(await response.text());
      } else {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          const chunk = decoder.decode(value, { stream: true });
          setAnswer((current) => current + chunk);
        }
        setAnswer((current) => current + decoder.decode());
      }
      setQuestion("");
    } catch {
      setError(
        ar
          ? "تعذّر الحصول على إجابة الآن. أعد المحاولة أو تواصل مع سيليستيا."
          : "We couldn't answer right now. Try again or contact Celestia support.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="mt-6 border-t border-border pt-6 text-start"
      aria-labelledby="order-assistant-title"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-[hsl(var(--wine))]">
          <Sparkles className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 id="order-assistant-title" className="text-lg font-bold text-[hsl(var(--wine))]">
            {ar ? "اسأل عن طلبك" : "Ask about your order"}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {ar
              ? "إجابات ذكية تعتمد فقط على تفاصيل هذا الطلب وسياسات المتجر. لا تحفظ سيليستيا سؤالك."
              : "AI answers use only this order and Celestia's stated policies. Your question is not saved."}
          </p>
        </div>
      </div>
      <label htmlFor="order-question" className="sr-only">
        {ar ? "سؤالك عن الطلب" : "Your order question"}
      </label>
      <textarea
        id="order-question"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        maxLength={800}
        rows={3}
        disabled={busy}
        dir="auto"
        enterKeyHint="send"
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            void ask();
          }
        }}
        placeholder={ar ? "مثلاً: ما الخطوة التالية؟" : "For example: What happens next?"}
        className="mt-4 min-h-24 w-full resize-y rounded-2xl border border-input bg-card p-4 text-base outline-none transition focus:border-[hsl(var(--rose))] disabled:opacity-60"
        data-testid="input-order-question"
      />
      <Button
        type="button"
        variant="store"
        onClick={() => void ask()}
        disabled={busy || question.trim().length === 0}
        className="mt-3 min-h-11 rounded-full px-5"
        data-testid="button-ask-order-assistant"
      >
        {busy ? <LoaderCircle className="animate-spin" /> : <Send />}
        {busy ? (ar ? "جارٍ التفكير…" : "Thinking…") : ar ? "إرسال السؤال" : "Ask assistant"}
      </Button>
      {busy && (
        <p role="status" className="mt-3 text-xs text-muted-foreground">
          {ar ? "قد تبدأ الإجابة خلال لحظات." : "Your answer may start appearing in a moment."}
        </p>
      )}
      {answer && (
        <div
          className="mt-4 whitespace-pre-wrap break-words rounded-2xl bg-secondary/70 p-4 text-sm leading-relaxed"
          dir="auto"
          aria-live="polite"
          data-testid="order-assistant-answer"
        >
          {answer}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
