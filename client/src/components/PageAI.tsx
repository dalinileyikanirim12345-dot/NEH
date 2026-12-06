import { useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { toast } from "sonner";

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
      const response = await fetch("/api/coach/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: `Sayfa: ${page}. Öğrenci sorusu: ${message}`, history: [] }) });
      const data = await response.json();
      setReply(data.reply || "Koç şu anda yanıt veremedi; biraz sonra tekrar deneyelim.");
    } catch { setReply("Bağlantı kesildi. Ana koç ekranındaki yerel yedekle çalışmaya devam edebilirsin."); toast.info("AI bağlantısı yenileniyor."); }
    finally { setBusy(false); }
  };
  return <aside className="page-ai" aria-label="Sayfa AI yardımcısı"><div className="page-ai-head"><span><Bot size={16} /> SAYFA AI / 7·24</span><button onClick={onClose} aria-label="AI panelini kapat"><X size={15} /></button></div><p>{reply}</p><div className="page-ai-compose"><input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") ask(); }} placeholder={busy ? "Koç düşünüyor..." : "Bu sayfayı bana açıkla..."} /><button onClick={ask} disabled={busy || !draft.trim()} aria-label="AI'ya gönder"><Send size={14} /></button></div></aside>;
}
