import { useState } from "react";
import { Upload } from "lucide-react";
import { img, STORE_IMAGE_KEYS } from "@/config";
import { adminErrorMessage, uploadAdminImage } from "@/lib/admin-client";
import { useI18n } from "@/lib/i18n";
import { fieldCls, labelCls } from "./admin-shell";

const artworkLabels = new Map([
  ["celestia-logo.jpg", "شعار سيليستيا (JPG)"], ["celestia-logo.png", "شعار سيليستيا (PNG)"],
  ["free-fire.jpg", "فري فاير"], ["genshin.jpg", "جينشين إمباكت"], ["hero.jpg", "الصورة الرئيسية"],
  ["hsr.jpg", "هونكاي: ستار ريل"], ["identity-v.jpg", "آيدنتيتي 5"], ["lads.jpg", "الحب والفضاء العميق"],
  ["marvel-rivals.jpg", "مارفل رايفلز"], ["mlbb.jpg", "موبايل ليجندز"], ["neverness-to-everness.jpg", "نيفرنس تو إيفرنس"],
  ["pubg.jpg", "ببجي"], ["roblox.jpg", "روبلوكس"], ["wuwa.jpg", "ووذرينغ ويفز"], ["zenless-zone-zero.jpg", "زينلس زون زيرو"],
]);

/* Choose a built-in CELESTIA artwork or upload a new image; reports either an asset key or an uploaded media path. */
export function ImagePicker({ value, onChange, onUploaded, label }: {
  value: string; onChange: (value: string) => void; onUploaded?: (objectPath: string) => void; label?: string;
}): React.JSX.Element {
  const { tr, lang } = useI18n();
  const [busy, setBusy] = useState(false);
  const shown = label ?? tr("Image", "الصورة");
  const [error, setError] = useState("");
  const builtin = STORE_IMAGE_KEYS.includes(value);
  return (
    <div className={labelCls}>
      <span>{shown}</span>
      <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-start gap-3">
        {value === "" ? <span className="aspect-[4/5] w-20 rounded-xl bg-secondary" /> : <img src={img(value)} alt="" className="aspect-[4/5] w-20 rounded-xl object-cover" />}
        <div className="grid gap-2 font-normal">
          <select className={fieldCls} aria-label={`${shown}: ${tr("built-in artwork", "صورة مدمجة")}`} value={builtin ? value : ""} onChange={(e) => { if (e.target.value !== "") { onChange(e.target.value); } }}>
            <option value="">{builtin ? tr("Built-in artwork", "صورة مدمجة") : tr("Uploaded image (choose built-in to replace)", "صورة مرفوعة (اختر صورة مدمجة لاستبدالها)")}</option>
            {STORE_IMAGE_KEYS.map((k) => <option key={k} value={k}>{lang === "ar" ? artworkLabels.get(k) ?? k : k}</option>)}
          </select>
          <label className="btn-outline inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold">
            <Upload className="h-4 w-4" />{busy ? tr("Uploading…", "جارٍ الرفع…") : tr("Upload image", "رفع صورة")}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file === undefined) { return; }
                setBusy(true); setError("");
                void (async (): Promise<void> => {
                  try {
                    const r = await uploadAdminImage(file);
                    onChange(r.url);
                    onUploaded?.(r.objectPath);
                  } catch (error_) {
                    setError(adminErrorMessage(error_ instanceof Error ? error_ : null, lang));
                  } finally {
                    setBusy(false);
                  }
                })();
              }} />
          </label>
          {error !== "" && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
      </div>
    </div>
  );
}
