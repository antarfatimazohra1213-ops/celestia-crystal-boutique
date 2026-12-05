import { Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useCatalog } from "@/lib/catalog-live";
import { resolveFaq } from "@/lib/faq-content";

export function FaqList({ limit }: { limit?: number }): React.JSX.Element  {
  const { lang } = useI18n();
  const { content } = useCatalog();
  const allItems = resolveFaq(content, lang);
  const items = limit !== undefined && limit !== 0 ? allItems.slice(0, limit) : allItems;
  return (
    <div className="space-y-3">
      {items.map((f, i) => (
        <details key={i} className="soft-card group rounded-[1.4rem] px-5 py-1 open:pb-4" data-testid={`faq-${i}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 break-words py-3.5 font-bold text-[hsl(var(--wine))] [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary transition group-open:rotate-45"><Plus className="h-4 w-4" /></span>
          </summary>
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
