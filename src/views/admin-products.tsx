import { useState } from "react";
import { ImagePlus, Plus, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { img } from "@/config";
import { AdminShell, Field, areaCls, fieldCls } from "@/components/admin/admin-shell";
import { ImagePicker } from "@/components/admin/image-picker";
import { adminErrorMessage, uploadAdminImage, useAdminAction, useAdminStore } from "@/lib/admin-client";
import type { AdminGame, AdminPackage } from "@/lib/admin-client";
import type { PackageInput } from "@/lib/admin-schemas";
import { ALL_CATEGORIES } from "@/lib/catalog-merge";
import { useI18n } from "@/lib/i18n";
import { formatDZD, usePageMeta } from "@/lib/format";

const EMPTY_GAME: AdminGame = {
  slug: "", name: "", name_ar: "", category: "action", image: "hero.jpg", currency_en: "", currency_ar: "",
  tagline_en: "", tagline_ar: "", description_en: "", description_ar: "", featured: false, popular: false, available: true, position: 100,
};
const toNum = (v: string): number | null => { const n = Number(v); return v.trim() !== "" && Number.isInteger(n) && n > 0 ? n : null; };

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }): React.JSX.Element {
  return <label className="inline-flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={checked} onChange={(e) => { onChange(e.target.checked); }} />{label}</label>;
}

function GameForm({ initial, isNew, onSaved }: { initial: AdminGame; isNew: boolean; onSaved: (slug: string) => void }): React.JSX.Element {
  const { tr, t, lang } = useI18n();
  const act = useAdminAction();
  const [g, setG] = useState(initial);
  const set = (patch: Partial<AdminGame>): void => { setG((cur) => ({ ...cur, ...patch })); };
  return (
    <form className="soft-card grid gap-4 rounded-3xl p-5 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      act.mutate({ action: "saveGame", originalSlug: isNew ? null : initial.slug, game: g }, { onSuccess: () => { toast.success(tr(`${g.name} saved`, `تم حفظ ${g.name_ar || g.name}`)); onSaved(g.slug); } });
    }}>
      <h2 className="text-xl sm:col-span-2">{isNew ? tr("New game", "لعبة جديدة") : tr(`Edit ${initial.name}`, `تعديل ${initial.name_ar || initial.name}`)}</h2>
      <Field label={tr("Name (English)", "الاسم (بالإنجليزية)")}><input required className={fieldCls} dir="ltr" value={g.name} onChange={(e) => { set({ name: e.target.value }); }} /></Field>
      <Field label={tr("Name (Arabic)", "الاسم (بالعربية)")}><input className={fieldCls} dir="rtl" value={g.name_ar} onChange={(e) => { set({ name_ar: e.target.value }); }} /></Field>
      <Field label={tr("Web address (e.g. genshin-impact)", "عنوان الصفحة (مثال: genshin-impact)")}><input required className={fieldCls} dir="ltr" value={g.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={(e) => { set({ slug: e.target.value.toLowerCase() }); }} /></Field>
      <Field label={tr("Category", "الفئة")}><select className={fieldCls} value={g.category} onChange={(e) => { set({ category: ALL_CATEGORIES.find((c) => c === e.target.value) ?? "action" }); }}>{ALL_CATEGORIES.map((c) => <option key={c} value={c}>{t.categories[c]}</option>)}</select></Field>
      <Field label={tr("In-game currency (English)", "عملة اللعبة (بالإنجليزية)")}><input className={fieldCls} dir="ltr" value={g.currency_en} placeholder={tr("Diamonds", "ألماس")} onChange={(e) => { set({ currency_en: e.target.value }); }} /></Field>
      <Field label={tr("In-game currency (Arabic)", "عملة اللعبة (بالعربية)")}><input className={fieldCls} dir="rtl" value={g.currency_ar} onChange={(e) => { set({ currency_ar: e.target.value }); }} /></Field>
      <Field label={tr("Short tagline (English)", "وصف مختصر (بالإنجليزية)")}><input className={fieldCls} dir="ltr" value={g.tagline_en} onChange={(e) => { set({ tagline_en: e.target.value }); }} /></Field>
      <Field label={tr("Short tagline (Arabic)", "وصف مختصر (بالعربية)")}><input className={fieldCls} dir="rtl" value={g.tagline_ar} onChange={(e) => { set({ tagline_ar: e.target.value }); }} /></Field>
      <Field label={tr("Description (English)", "الوصف (بالإنجليزية)")}><textarea rows={4} className={areaCls} dir="ltr" value={g.description_en} onChange={(e) => { set({ description_en: e.target.value }); }} /></Field>
      <Field label={tr("Description (Arabic)", "الوصف (بالعربية)")}><textarea rows={4} dir="rtl" className={areaCls} value={g.description_ar} onChange={(e) => { set({ description_ar: e.target.value }); }} /></Field>
      <ImagePicker value={g.image} onChange={(image) => { set({ image }); }} />
      <div className="grid content-start gap-3">
        <Field label={tr("Display order (lower shows first)", "ترتيب العرض (الأصغر يظهر أولًا)")}><input type="number" min={0} className={fieldCls} value={g.position} onChange={(e) => { set({ position: Math.max(0, Number(e.target.value) || 0) }); }} /></Field>
        <Toggle label={tr("Available on the website", "متاحة على الموقع")} checked={g.available} onChange={(available) => { set({ available }); }} />
        <Toggle label={tr("Featured on homepage", "مميزة في الصفحة الرئيسية")} checked={g.featured} onChange={(featured) => { set({ featured }); }} />
        <Toggle label={tr("Popular", "رائجة")} checked={g.popular} onChange={(popular) => { set({ popular }); }} />
      </div>
      {act.error !== null && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive sm:col-span-2">{adminErrorMessage(act.error, lang)}</p>}
      <button type="submit" disabled={act.isPending} className="btn-rose justify-self-start rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">{act.isPending ? tr("Saving…", "جارٍ الحفظ…") : isNew ? tr("Create game", "إنشاء اللعبة") : tr("Save game", "حفظ اللعبة")}</button>
    </form>
  );
}

function PackageRow({ pkg, gameSlug, isNew, onDone }: { pkg: AdminPackage; gameSlug: string; isNew: boolean; onDone?: () => void }): React.JSX.Element {
  const { tr, lang } = useI18n();
  const act = useAdminAction();
  const [p, setP] = useState({ id: pkg.id, amount: pkg.amount === null ? "" : String(pkg.amount), name_en: pkg.name_en ?? "", name_ar: pkg.name_ar ?? "", price: pkg.price_dzd === null ? "" : String(pkg.price_dzd), available: pkg.available, position: String(pkg.position), image_path: pkg.image_path });
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState("");
  const payload = (imagePath: string | null = p.image_path): PackageInput => ({
    id: p.id.trim().toLowerCase(), game_slug: gameSlug, amount: toNum(p.amount), name_en: p.name_en, name_ar: p.name_ar,
    price_dzd: toNum(p.price), available: p.available, position: Math.max(0, Number(p.position) || 0), image_path: imagePath,
  });
  const save = (): void => {
    act.mutate({ action: "savePackage", originalId: isNew ? null : pkg.id, pkg: payload() }, { onSuccess: () => { toast.success(tr("Package saved", "تم حفظ الباقة")); onDone?.(); } });
  };
  const saveImage = (imagePath: string | null): void => {
    setImageError("");
    if (isNew) {
      setP((current) => ({ ...current, image_path: imagePath }));
      return;
    }
    act.mutate({ action: "savePackage", originalId: pkg.id, pkg: payload(imagePath) }, {
      onSuccess: () => {
        setP((current) => ({ ...current, image_path: imagePath }));
        toast.success(imagePath === null ? tr("Package image removed", "تمت إزالة صورة الباقة") : tr("Package image updated", "تم تحديث صورة الباقة"));
      },
    });
  };
  const upload = (file: File): void => {
    setImageBusy(true);
    setImageError("");
    void (async (): Promise<void> => {
      try {
        const result = await uploadAdminImage(file);
        saveImage(result.objectPath);
      } catch (error) {
        setImageError(adminErrorMessage(error instanceof Error ? error : null, lang));
      } finally {
        setImageBusy(false);
      }
    })();
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-3" data-testid={`admin-package-${isNew ? "new" : pkg.id}`}>
      <div className="grid gap-2 sm:grid-cols-[1.2fr_0.8fr_1.2fr_1.2fr_1fr_0.6fr]">
        <Field label={tr("Package ID", "معرّف الباقة")}><input className={fieldCls} dir="ltr" value={p.id} onChange={(e) => { setP({ ...p, id: e.target.value }); }} /></Field>
        <Field label={tr("Amount", "الكمية")}><input className={fieldCls} inputMode="numeric" value={p.amount} onChange={(e) => { setP({ ...p, amount: e.target.value }); }} /></Field>
        <Field label={tr("Name (EN, optional)", "الاسم (بالإنجليزية، اختياري)")}><input className={fieldCls} dir="ltr" value={p.name_en} onChange={(e) => { setP({ ...p, name_en: e.target.value }); }} /></Field>
        <Field label={tr("Name (AR, optional)", "الاسم (بالعربية، اختياري)")}><input className={fieldCls} dir="rtl" value={p.name_ar} onChange={(e) => { setP({ ...p, name_ar: e.target.value }); }} /></Field>
        <Field label={tr("Price (DZD, empty = on request)", "السعر (دج، فارغ = حسب الطلب)")}><input className={fieldCls} inputMode="numeric" aria-label={tr(`Price for ${p.id}`, `سعر ${p.id}`)} value={p.price} onChange={(e) => { setP({ ...p, price: e.target.value }); }} /></Field>
        <Field label={tr("Order", "الترتيب")}><input className={fieldCls} inputMode="numeric" value={p.position} onChange={(e) => { setP({ ...p, position: e.target.value }); }} /></Field>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-secondary/45 p-3">
        {p.image_path === null ? (
          <span className="grid h-16 w-20 shrink-0 place-items-center rounded-lg border border-dashed border-border bg-card text-muted-foreground" aria-label={tr("No custom package image", "لا توجد صورة مخصصة للباقة")}><ImagePlus className="h-5 w-5" /></span>
        ) : (
          <img src={img(`/api/media/${p.image_path}`)} alt={tr("Custom package", "صورة الباقة المخصصة")} className="h-16 w-20 shrink-0 rounded-lg object-cover" data-testid={`image-package-${isNew ? "new" : pkg.id}`} />
        )}
        <div className="min-w-40 flex-1">
          <p className="text-xs font-bold text-[hsl(var(--wine))]">{tr("Package image", "صورة الباقة")}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{isNew ? tr("Saved when you add the package.", "تُحفظ عند إضافة الباقة.") : tr("Separate from the game cover. Changes save immediately.", "مستقلة عن غلاف اللعبة. تُحفظ التغييرات فورًا.")}</p>
          {p.image_path === null && <p className="mt-0.5 text-[11px] text-muted-foreground">{tr("The game cover is used until you upload one.", "يُستخدم غلاف اللعبة حتى ترفع صورة للباقة.")}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className={`btn-outline inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${imageBusy || act.isPending ? "pointer-events-none opacity-60" : ""}`}>
            <Upload className="h-3.5 w-3.5" />{imageBusy ? tr("Uploading…", "جارٍ الرفع…") : p.image_path === null ? tr("Upload image", "رفع صورة") : tr("Replace image", "استبدال الصورة")}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={imageBusy || act.isPending} aria-label={tr(`Upload image for ${p.id}`, `رفع صورة للباقة ${p.id}`)} data-testid={`input-package-image-${isNew ? "new" : pkg.id}`}
              onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file !== undefined) { upload(file); } }} />
          </label>
          {p.image_path !== null && <button type="button" disabled={imageBusy || act.isPending} onClick={() => { saveImage(null); }} className="btn-outline inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-destructive disabled:opacity-60" data-testid={`button-remove-package-image-${isNew ? "new" : pkg.id}`}><Trash2 className="h-3.5 w-3.5" />{tr("Remove image", "إزالة الصورة")}</button>}
        </div>
      </div>
      {imageError !== "" && <p role="alert" className="mt-2 text-xs text-destructive">{imageError}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Toggle label={tr("Available", "متاحة")} checked={p.available} onChange={(available) => { setP({ ...p, available }); }} />
        <span className="text-xs text-muted-foreground">{toNum(p.price) === null ? tr("Price on request", "السعر حسب الطلب") : formatDZD(toNum(p.price) ?? 0, lang)}</span>
        <button type="button" disabled={act.isPending || imageBusy} onClick={save} className="btn-rose ms-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold disabled:opacity-60" data-testid={`button-save-package-${isNew ? "new" : pkg.id}`}><Save className="h-3.5 w-3.5" />{isNew ? tr("Add package", "إضافة باقة") : tr("Save", "حفظ")}</button>
        {!isNew && <button type="button" disabled={act.isPending || imageBusy} onClick={() => { if (window.confirm(tr(`Delete package ${pkg.id}? Past orders keep their details.`, `حذف الباقة ${pkg.id}؟ تحتفظ الطلبات السابقة بتفاصيلها.`))) { act.mutate({ action: "deletePackage", id: pkg.id }, { onSuccess: () => { toast.success(tr("Package deleted", "تم حذف الباقة")); } }); } }} className="btn-outline inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-destructive"><Trash2 className="h-3.5 w-3.5" />{tr("Delete", "حذف")}</button>}
      </div>
      {act.error !== null && <p role="alert" className="mt-2 text-xs text-destructive">{adminErrorMessage(act.error, lang)}</p>}
    </div>
  );
}

function Products(): React.JSX.Element {
  const { tr, t, lang } = useI18n();
  const store = useAdminStore();
  const del = useAdminAction();
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addingPkg, setAddingPkg] = useState(0);
  if (store.data === undefined) {
    return <p className="py-10 text-center text-sm text-muted-foreground">{store.isLoading ? tr("Loading products…", "جارٍ تحميل المنتجات…") : tr("Products could not load.", "تعذّر تحميل المنتجات.")}</p>;
  }
  const { games, packages } = store.data;
  const game = adding ? null : games.find((g) => g.slug === selected) ?? null;
  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="grid content-start gap-2">
        <button type="button" className="btn-rose inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold" onClick={() => { setAdding(true); setSelected(null); }}><Plus className="h-4 w-4" />{tr("Add game", "إضافة لعبة")}</button>
        {games.map((g) => (
          <button key={g.slug} type="button" onClick={() => { setSelected(g.slug); setAdding(false); }} data-testid={`admin-game-${g.slug}`}
            className={`grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-3 rounded-2xl border p-2 text-start transition ${selected === g.slug && !adding ? "border-primary bg-secondary" : "border-border bg-card hover:bg-secondary/60"}`}>
            <img src={img(g.image)} alt="" className="h-12 w-10 rounded-lg object-cover" />
            <span className="min-w-0"><span className="block truncate text-sm font-bold text-[hsl(var(--wine))]">{lang === "ar" ? g.name_ar || g.name : g.name}</span>
              <span className="block text-xs text-muted-foreground">{t.card.packages(packages.filter((p) => p.game_slug === g.slug).length)} · {g.available ? tr("Visible", "ظاهرة") : tr("Hidden", "مخفية")}</span></span>
          </button>
        ))}
      </aside>
      <div className="grid content-start gap-6">
        {adding && <GameForm key="new" initial={EMPTY_GAME} isNew onSaved={(slug) => { setAdding(false); setSelected(slug); }} />}
        {game === null && !adding && <p className="soft-card rounded-3xl p-8 text-center text-sm text-muted-foreground">{tr("Choose a game to edit its details, images, packages and prices.", "اختر لعبة لتعديل تفاصيلها وصورها وباقاتها وأسعارها.")}</p>}
        {game !== null && (
          <>
            <GameForm key={game.slug} initial={game} isNew={false} onSaved={setSelected} />
            <section className="soft-card rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl">{tr("Packages & prices", "الباقات والأسعار")}</h2>
                <button type="button" className="btn-outline inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold" onClick={() => { setAddingPkg((n) => n + 1); }}><Plus className="h-4 w-4" />{tr("New package", "باقة جديدة")}</button>
              </div>
              <div className="mt-4 grid gap-3">
                {addingPkg > 0 && <PackageRow key={`new-${addingPkg}`} isNew gameSlug={game.slug} onDone={() => { setAddingPkg(0); }}
                  pkg={{ id: `${game.slug}-`, game_slug: game.slug, amount: null, name_en: null, name_ar: null, price_dzd: null, available: true, position: packages.filter((p) => p.game_slug === game.slug).length, image_path: null }} />}
                {packages.filter((p) => p.game_slug === game.slug).map((p) => <PackageRow key={`${p.id}-${p.price_dzd ?? ""}-${String(p.available)}-${p.image_path ?? ""}`} pkg={p} gameSlug={game.slug} isNew={false} />)}
              </div>
            </section>
            <button type="button" disabled={del.isPending} className="btn-outline inline-flex w-fit items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-destructive"
              onClick={() => { if (window.confirm(tr(`Delete ${game.name} and all its packages from the website? Past orders keep their details. To hide it temporarily, untick "Available" instead.`, `حذف ${game.name_ar || game.name} وجميع باقاتها من الموقع؟ تحتفظ الطلبات السابقة بتفاصيلها. لإخفائها مؤقتًا، ألغِ تحديد خيار «متاحة» بدلًا من الحذف.`))) { del.mutate({ action: "deleteGame", slug: game.slug }, { onSuccess: () => { setSelected(null); toast.success(tr("Game deleted", "تم حذف اللعبة")); } }); } }}>
              <Trash2 className="h-4 w-4" />{tr("Delete game", "حذف اللعبة")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminProductsPage(): React.JSX.Element {
  const { tr } = useI18n();
  usePageMeta(tr("Products & Prices", "المنتجات والأسعار"), tr("Manage CELESTIA products.", "إدارة منتجات سيليستيا."), "CELESTIA");
  return (
    <AdminShell title={tr("Products & Prices", "المنتجات والأسعار")} subtitle={tr("Add, edit or remove games and packages, update prices, images, descriptions and availability.", "أضف الألعاب والباقات أو عدّلها أو احذفها، وحدّث الأسعار والصور والأوصاف والتوفر.")} next="/admin/products">
      <Products />
    </AdminShell>
  );
}
