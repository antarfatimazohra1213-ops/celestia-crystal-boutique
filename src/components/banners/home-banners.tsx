import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { img } from "@/config";
import { Link } from "@/lib/router-compat";
import { useI18n } from "@/lib/i18n";
import { useCatalog } from "@/lib/catalog-live";
import { BANNER_TEXT, bannerTarget } from "./banner-utils";

const SLIDE_MS = 5000;
const FALLBACK = [{ id: "builtin", title: { en: "", ar: "" }, destination: "/games", image: "hero.jpg" }];

/* Auto-sliding promotional carousel shown at the top of the homepage, managed from Admin → Website Content. */
export function HeroCarousel(): React.JSX.Element {
  const { banners } = useCatalog();
  const { l, lang, dir } = useI18n();
  const copy = BANNER_TEXT[lang];
  const slides = banners.length > 0 ? banners : FALLBACK;
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);
  const current = index % n;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
  }, []);
  const go = useCallback((i: number) => { setIndex(((i % n) + n) % n); }, [n]);
  useEffect(() => {
    if (n < 2 || paused || hovered || reduced) { return undefined; }
    const timer = window.setInterval(() => { setIndex((i) => (i + 1) % n); }, SLIDE_MS);
    return () => { window.clearInterval(timer); };
  }, [n, paused, hovered, reduced]);

  const sign = dir === "rtl" ? 1 : -1;
  return (
    <div className="relative mx-auto w-full max-w-[520px]" role="region" aria-roledescription="carousel" aria-label={copy.region} data-testid="section-banners"
      onMouseEnter={() => { setHovered(true); }} onMouseLeave={() => { setHovered(false); }}
      onFocus={() => { setHovered(true); }} onBlur={() => { setHovered(false); }}
      onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        const start = touchX.current; touchX.current = null;
        const end = e.changedTouches[0]?.clientX;
        if (start === null || end === undefined || Math.abs(end - start) < 40) { return; }
        const forward = (end < start) === (dir !== "rtl");
        go(current + (forward ? 1 : -1));
      }}>
      <div className="overflow-hidden rounded-[1.8rem] border-[6px] border-[hsl(30_60%_99%)] shadow-[0_24px_50px_-24px_hsl(343_50%_30%/.55)]">
        <div className="flex transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none" style={{ transform: `translateX(${sign * current * 100}%)` }}>
          {slides.map((b, i) => {
            const target = bannerTarget(b.destination);
            const title = l(b.title);
            const inner = (
              <>
                <img src={img(b.image)} alt={title} loading={i === 0 ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover" />
                {title !== "" && <>
                  <span className="absolute inset-0 bg-[linear-gradient(0deg,hsl(343_50%_20%/.72),transparent_60%)]" />
                  <span className="relative z-10 flex h-full flex-col justify-end p-5 pb-10 text-[hsl(30_60%_98%)]">
                    <span className="text-xs font-bold uppercase tracking-wide opacity-80">{copy.eyebrow}</span>
                    <span className="mt-1 font-serif text-2xl leading-tight" data-testid={`text-banner-${b.id}`}>{title}</span>
                    {target !== null && <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold">{copy.cta}<ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></span>}
                  </span>
                </>}
              </>
            );
            const cls = "relative block aspect-[5/4] w-full shrink-0";
            const props = { "aria-hidden": i !== current, tabIndex: i === current ? 0 : -1, "aria-label": copy.slide(i + 1, n) } as const;
            if (target === null) { return <div key={b.id} className={cls} {...props}>{inner}</div>; }
            return target.kind === "internal"
              ? <Link key={b.id} href={target.href} className={cls} {...props}>{inner}</Link>
              : <a key={b.id} href={target.href} target="_blank" rel="noopener noreferrer" className={cls} {...props}>{inner}</a>;
          })}
        </div>
      </div>
      {n > 1 && <>
        <button type="button" aria-label={copy.prev} onClick={() => { go(current - 1); }} className="absolute start-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-card/85 text-[hsl(var(--wine))] shadow-sm"><ChevronLeft className="h-5 w-5 rtl:-scale-x-100" /></button>
        <button type="button" aria-label={copy.next} onClick={() => { go(current + 1); }} className="absolute end-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-card/85 text-[hsl(var(--wine))] shadow-sm"><ChevronRight className="h-5 w-5 rtl:-scale-x-100" /></button>
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-1.5">
          {slides.map((b, i) => (
            <button key={b.id} type="button" aria-label={copy.goTo(i + 1)} aria-current={i === current} onClick={() => { go(i); }}
              className={`h-2 rounded-full transition-all ${i === current ? "w-6 bg-[hsl(30_60%_98%)]" : "w-2 bg-[hsl(30_60%_98%/.55)]"}`} />
          ))}
          <button type="button" aria-label={paused ? copy.play : copy.pause} onClick={() => { setPaused((p) => !p); }} className="ms-1 grid h-6 w-6 place-items-center rounded-full bg-card/85 text-[hsl(var(--wine))]">
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
        </div>
      </>}
    </div>
  );
}
