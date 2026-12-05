import { useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, areaCls, fieldCls } from "@/components/admin/admin-shell";
import { adminErrorMessage, useAdminAction } from "@/lib/admin-client";
import type { AdminStore } from "@/lib/admin-client";
import { FAQ_DEFAULTS } from "@/lib/faq-content";
import { useI18n } from "@/lib/i18n";

export function FaqEditor({ store }: { store: AdminStore }): React.JSX.Element {
  const { tr, lang, dir } = useI18n();
  const act = useAdminAction();
  const [values, setValues] = useState(() => {
    const saved = new Map(store.content.map((item) => [item.key, item]));
    return FAQ_DEFAULTS.flatMap((item) => [
      { key: item.questionKey, fallback: item.question },
      { key: item.answerKey, fallback: item.answer },
    ]).map(({ key, fallback }) => ({
      key, value_en: saved.get(key)?.value_en || fallback.en,
      value_ar: saved.get(key)?.value_ar || fallback.ar, visible: true,
    }));
  });
  const update = (key: string, language: "en" | "ar", value: string): void => {
    setValues((current) => current.map((item) => item.key === key
      ? { ...item, [language === "en" ? "value_en" : "value_ar"]: value } : item));
  };
  return (
    <section dir={dir} className="grid min-w-0 gap-4" aria-labelledby="faq-editor-title">
      <h2 id="faq-editor-title" className="text-2xl">{tr("FAQ", "الأسئلة الشائعة")}</h2>
      <form className="grid min-w-0 gap-4" onSubmit={(event) => {
        event.preventDefault();
        act.mutate({ action: "saveContent", items: values }, {
          onSuccess: () => { toast.success(tr("FAQ saved", "تم حفظ الأسئلة الشائعة")); },
        });
      }}>
        {FAQ_DEFAULTS.map((item, index) => (
          <fieldset key={item.questionKey} disabled={act.isPending} className="soft-card grid min-w-0 gap-4 rounded-3xl p-5">
            <legend className="px-2 text-sm font-bold">{tr("Question", "السؤال")} {index + 1}</legend>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              {(["en", "ar"] as const).map((language) => {
                const languageLabel = language === "en" ? tr("English", "الإنجليزية") : tr("Arabic", "العربية");
                return (
                  <div key={language} className="grid min-w-0 gap-3">
                    <Field label={`${tr("Question", "السؤال")} ${index + 1} (${languageLabel})`}>
                      <input dir={language === "ar" ? "rtl" : "ltr"} maxLength={600} className={fieldCls}
                        value={values.find((value) => value.key === item.questionKey)?.[language === "en" ? "value_en" : "value_ar"] ?? ""}
                        onChange={(event) => { update(item.questionKey, language, event.target.value); }} />
                    </Field>
                    <Field label={`${tr("Answer", "الإجابة")} ${index + 1} (${languageLabel})`}>
                      <textarea dir={language === "ar" ? "rtl" : "ltr"} rows={4} maxLength={600} className={areaCls}
                        value={values.find((value) => value.key === item.answerKey)?.[language === "en" ? "value_en" : "value_ar"] ?? ""}
                        onChange={(event) => { update(item.answerKey, language, event.target.value); }} />
                    </Field>
                  </div>
                );
              })}
            </div>
          </fieldset>
        ))}
        {act.error !== null && <p role="alert" className="text-sm text-destructive">{adminErrorMessage(act.error, lang)}</p>}
        <Button type="submit" variant="store" disabled={act.isPending} className="justify-self-start rounded-full px-6 py-3 font-bold">
          <Save />{act.isPending ? tr("Saving…", "جارٍ الحفظ…") : tr("Save FAQ", "حفظ الأسئلة الشائعة")}
        </Button>
      </form>
    </section>
  );
}