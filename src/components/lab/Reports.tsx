import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { CipherName } from "@/lib/ciphers";
import { EXPERIMENTS, addReport, listReports, type NewReport, type Report } from "@/lib/reports";
import { Button, Card, Field } from "@/components/ui";

const COOLDOWN_MS = 60_000;
const LAST_KEY = "stream-lab:last-report";

export function Reports({ cipher }: { cipher: CipherName }) {
  const [list, setList] = useState<Report[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoadError(null);
    setList(null);
    listReports().then(setList, (e: Error) => setLoadError(e.message));
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, [load]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    // Honeypot: odam ko'rmaydigan maydon to'ldirilgan bo'lsa — bot; jimgina "muvaffaqiyat" ko'rsatamiz
    if (String(f.get("website") ?? "")) {
      form.reset();
      return setStatus({ ok: true, msg: "Hisobot saqlandi ✓" });
    }
    const wait = Number(localStorage.getItem(LAST_KEY) ?? 0) + COOLDOWN_MS - Date.now();
    if (wait > 0) return setStatus({ ok: false, msg: `Keyingi hisobotni ${Math.ceil(wait / 1000)} soniyadan keyin yuboring` });

    const pct = String(f.get("recovered_pct") ?? "");
    const report: NewReport = {
      student: String(f.get("student")).trim(),
      group_name: String(f.get("group_name")).trim(),
      cipher: f.get("cipher") as CipherName,
      experiment: f.get("experiment") as NewReport["experiment"],
      recovered_pct: pct === "" ? null : Number(pct),
      conclusion: String(f.get("conclusion")).trim(),
    };
    setBusy(true);
    setStatus(null);
    try {
      const [saved] = await addReport(report);
      localStorage.setItem(LAST_KEY, String(Date.now()));
      setList((l) => [saved, ...(l ?? [])]);
      setStatus({ ok: true, msg: "Hisobot saqlandi ✓" });
      form.reset();
    } catch (err) {
      setStatus({ ok: false, msg: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <Card title="Laboratoriya hisobotini topshirish">
        <form onSubmit={submit} className="space-y-4" aria-busy={busy}>
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <Field label="F.I.Sh."><input name="student" required minLength={2} maxLength={80} autoComplete="name" /></Field>
            <Field label="Guruh"><input name="group_name" required maxLength={40} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Algoritm">
              <select name="cipher" defaultValue={cipher} key={cipher}>
                <option value="chacha20">ChaCha20</option>
                <option value="salsa20">Salsa20</option>
              </select>
            </Field>
            <Field label="Tiklangan baytlar, %" hint="ixtiyoriy"><input name="recovered_pct" type="number" min={0} max={100} inputMode="numeric" /></Field>
          </div>
          <Field label="Tajriba">
            <select name="experiment" defaultValue="nonce_reuse">
              {Object.entries(EXPERIMENTS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </Field>
          <Field label="Xulosa" hint="10–2000 belgi">
            <textarea name="conclusion" rows={4} required minLength={10} maxLength={2000}
              placeholder="Masalan: bir xil nonce bilan C1⊕C2 = P1⊕P2 bo'ldi va P1 ma'lum bo'lgani uchun P2 ning 100% i tiklandi…" />
          </Field>
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Veb-sayt <input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <p className="text-xs text-muted">Kalit va nonce yuborilmaydi: faqat yuqoridagi maydonlar saqlanadi va boshqa talabalarga ko&apos;rinadi.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={busy}>{busy ? "Yuborilmoqda…" : "Hisobotni yuborish"}</Button>
            <span role="status" aria-live="polite" className={`text-sm ${status?.ok ? "text-accent" : "text-danger"}`}>{status?.msg}</span>
          </div>
        </form>
      </Card>

      <Card title={<span className="flex justify-between"><span>So&apos;nggi hisobotlar</span><span className="font-mono text-xs font-normal text-muted">{list?.length ?? "…"}</span></span>}>
        <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1" aria-live="polite" aria-busy={list === null && !loadError}>
          {loadError && (
            <div className="rounded-lg border border-danger/40 bg-danger/10 p-4 text-sm text-danger">
              <p>Hisobotlarni yuklab bo&apos;lmadi: {loadError}</p>
              <Button variant="ghost" className="mt-3" onClick={load}>Qayta urinish</Button>
            </div>
          )}
          {list === null && !loadError && [0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-lg border border-line bg-ink/60 p-4">
              <div className="h-3 w-1/3 rounded bg-panel-2" />
              <div className="mt-3 h-3 w-1/4 rounded bg-panel-2" />
              <div className="mt-3 h-3 w-5/6 rounded bg-panel-2" />
            </div>
          ))}
          {list?.length === 0 && <p className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">Hali hisobot yo&apos;q. Birinchi bo&apos;ling!</p>}
          {list?.map((r) => (
            <article key={r.id} className="rounded-lg border border-line bg-ink/60 p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-white">{r.student}</span>
                <span className="text-muted">· {r.group_name}</span>
                <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">{r.cipher}</span>
                <time dateTime={r.created_at} className="ml-auto font-mono text-[10px] text-muted">{new Date(r.created_at).toLocaleString("uz-UZ")}</time>
              </div>
              <div className="mt-1 text-xs text-accent">
                {EXPERIMENTS[r.experiment] ?? r.experiment}{r.recovered_pct !== null && ` · ${r.recovered_pct}% tiklandi`}
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-text/85">{r.conclusion}</p>
            </article>
          ))}
        </div>
      </Card>
    </div>
  );
}
