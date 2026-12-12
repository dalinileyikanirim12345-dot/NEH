import { useEffect, useState } from "react";
import { Check, Cpu, Download, HardDrive, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LOCAL_MODELS, getLocalAiState, getModel, isModelDownloaded, localAiSupported, removeLocalModel, selectLocalModel, subscribeLocalAi } from "../lib/localAi";

type Props = { context?: string };

function formatMB(mb: number) {
  return mb >= 1000 ? `${(mb / 1000).toFixed(2)} GB` : `${mb} MB`;
}

function formatEta(seconds?: number) {
  if (!seconds) return "";
  return seconds >= 60 ? `${Math.ceil(seconds / 60)} dk` : `${seconds} sn`;
}

export default function ModelPicker({ context = "Yapay öğretmen" }: Props) {
  const [ai, setAi] = useState(getLocalAiState);
  const [open, setOpen] = useState(false);
  const [candidate, setCandidate] = useState(ai.modelId ?? LOCAL_MODELS.find((model) => model.recommended)!.id);
  const [cached, setCached] = useState<Record<string, boolean>>({});
  const supported = localAiSupported();
  const busy = ai.status === "downloading" || ai.status === "preparing";
  const active = getModel(ai.modelId);

  useEffect(() => subscribeLocalAi(setAi), []);

  useEffect(() => {
    if (!open || !supported) return;
    let cancelled = false;
    Promise.all(LOCAL_MODELS.map(async (model) => [model.id, await isModelDownloaded(model.id)] as const)).then((entries) => {
      if (!cancelled) setCached(Object.fromEntries(entries));
    });
    return () => { cancelled = true; };
  }, [open, supported, ai.status]);

  const start = async () => {
    try {
      await selectLocalModel(candidate);
      toast.success(`${getModel(candidate)?.name} hazır. Yapay öğretmen ve koç artık cihazında çalışıyor.`);
      setOpen(false);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Model yüklenemedi.");
    }
  };

  const remove = async (id: string) => {
    await removeLocalModel(id);
    setCached((current) => ({ ...current, [id]: false }));
    toast.success(`${getModel(id)?.name} cihazdan silindi.`);
  };

  const progress = ai.totalBytes && ai.downloadedBytes !== undefined ? Math.min(100, Math.round((ai.downloadedBytes / ai.totalBytes) * 100)) : 0;
  const triggerLabel = busy ? `${active?.name ?? "Model"} · %${progress}` : active ? `${active.name}${ai.status === "ready" ? " · hazır" : ""}` : "Yapay zeka seç";
  const chosen = getModel(candidate)!;
  const candidateLoaded = ai.modelId === candidate && ai.status === "ready";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={`model-chip ${ai.status === "ready" ? "is-ready" : ""}`} aria-label={`${context} için yapay zeka modeli seç. Şu an: ${triggerLabel}`}>
          {busy ? <Loader2 size={14} className="spin" aria-hidden="true" /> : <Cpu size={14} aria-hidden="true" />}
          <span>{triggerLabel}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="model-dialog">
        <div className="model-dialog-head">
          <span className="eyebrow">{context.toLocaleUpperCase("tr")} / CİHAZDA ÇALIŞAN YAPAY ZEKA</span>
          <DialogTitle className="model-dialog-title">Hangi yapay zekayla çalışalım?</DialogTitle>
          <DialogDescription className="model-dialog-desc">
            İndirme isteğe bağlıdır. Seçtiğin model bir kez indirilir, tarayıcında saklanır. Sonra soru yeri, Mega Akademi, yapay öğretmen ve koç bu modelle internete soru göndermeden çalışır.
          </DialogDescription>
        </div>

        {!supported && <p className="model-warning" role="alert">Bu tarayıcı WebGPU desteklemiyor. Chrome veya Edge&apos;in güncel sürümünü kullan. O zamana kadar hazır soru bankası çalışmaya devam eder.</p>}

        <div className="model-list" role="radiogroup" aria-label="Yapay zeka modelleri">
          {LOCAL_MODELS.map((model) => {
            const selected = candidate === model.id;
            const isActive = ai.modelId === model.id;
            return (
              <div key={model.id} className={`model-row ${selected ? "is-selected" : ""}`}>
                <button type="button" role="radio" aria-checked={selected} className="model-row-main" onClick={() => setCandidate(model.id)} disabled={busy}>
                  <span className="model-radio" aria-hidden="true">{selected && <Check size={12} />}</span>
                  <span className="model-row-copy">
                    <span className="model-row-title">
                      <strong>{model.name}</strong>
                      <small>{model.family}</small>
                      {model.recommended && <em className="model-tag">ÖNERİLEN</em>}
                      {isActive && ai.status === "ready" && <em className="model-tag is-live">KULLANILIYOR</em>}
                      {cached[model.id] && !(isActive && ai.status === "ready") && <em className="model-tag is-cached">İNDİRİLDİ</em>}
                    </span>
                    <span className="model-row-desc">{model.description}</span>
                    <span className="model-row-meta">
                      <span><Download size={12} aria-hidden="true" /> {formatMB(model.sizeMB)}</span>
                      <span><HardDrive size={12} aria-hidden="true" /> ~{formatMB(model.memoryMB)} bellek</span>
                      <span className="model-quality" aria-label={`Kalite ${model.quality} / 4`}>{[1, 2, 3, 4].map((level) => <i key={level} className={level <= model.quality ? "on" : ""} />)}</span>
                    </span>
                  </span>
                </button>
                {cached[model.id] && !busy && (
                  <button type="button" className="model-remove" onClick={() => remove(model.id)} aria-label={`${model.name} modelini cihazdan sil`}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {busy && (
          <div className="model-progress-box" aria-live="polite">
            <div className="model-progress-copy">
              <strong>{ai.status === "downloading" ? `${active?.name} indiriliyor` : "Model belleğe hazırlanıyor"}</strong>
              {ai.status === "downloading" && <span>%{progress}</span>}
            </div>
            <div className="model-progress-track"><span style={{ width: `${ai.status === "downloading" ? progress : 100}%` }} /></div>
            <small>{ai.status === "downloading" ? `${Math.round((ai.downloadedBytes ?? 0) / 1e6)} / ${Math.round((ai.totalBytes ?? 0) / 1e6)} MB${ai.etaSeconds ? ` · yaklaşık ${formatEta(ai.etaSeconds)} kaldı` : ""} · pencereyi kapatabilirsin, indirme sürer` : "Bu aşama birkaç saniye sürebilir."}</small>
          </div>
        )}

        {ai.status === "error" && ai.error && <p className="model-warning" role="alert">{ai.error}</p>}

        <div className="model-dialog-actions">
          <button type="button" className="model-skip" onClick={() => setOpen(false)}>Şimdilik indirme</button>
          <button type="button" className="model-start" onClick={start} disabled={!supported || busy || candidateLoaded}>
            {busy ? <Loader2 size={15} className="spin" aria-hidden="true" /> : <Download size={15} aria-hidden="true" />}
            {candidateLoaded ? "Bu model kullanılıyor" : cached[candidate] ? `${chosen.name} modelini aç` : `${chosen.name} indir · ${formatMB(chosen.sizeMB)}`}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
