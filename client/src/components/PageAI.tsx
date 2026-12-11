import { useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { toast } from "sonner";
import { localChat } from "../lib/localAi";

type Props = { page: string; onClose: () => void };
export default function PageAI({ page, onClose }: Props) {
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState("Bu sayfanın tamamını takip ediyorum. Hedefini veya takıldığın yeri yaz; sana bir sonraki uygulanabilir adımı vereyim.");
  const [busy, setBusy] = useState(false);
  const ask = async () => {
    const message = draft.trim();
    if (!message || busy) return;
    setBusy(true); setDraft("");
    try {
      const response = await localChat(`Sayfa: ${page}. Öğrenci sorusu: ${message}`, [], setReply);
      setReply(response);
    } catch (error) { const note = error instanceof Error ? error.message : "Yapay Öğretmen 0.5 başlatılamadı."; setReply(note); toast.info(note); }
    finally { setBusy(false); }
  };
  return <aside className="page-ai" aria-label="Yapay Öğretmen 0.5 yardım paneli"><div className="page-ai-head"><span><Bot size={16} /> YAPAY ÖĞRETMEN 0.5</span><button onClick={onClose} aria-label="Yardım panelini kapat"><X size={15} /></button></div><p>{reply}</p><div className="page-ai-compose"><input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") ask(); }} placeholder={busy ? "Öğretmenin düşünüyor..." : "Bu sayfayı bana açıkla..."} /><button onClick={ask} disabled={busy || !draft.trim()} aria-label="Öğretmene gönder"><Send size={14} /></button></div></aside>;
}
