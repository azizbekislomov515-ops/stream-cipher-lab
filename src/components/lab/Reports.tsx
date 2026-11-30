import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, FileText, LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";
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
      return setStatus({ ok: true, msg: "Hisobot saqlandi" });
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
      setStatus({ ok: true, msg: "Hisobot saqlandi" });
      form.reset();
    } catch (err) {
      setStatus({ ok: false, msg: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
      <Card title="Hisobotni topshirish">
        <form onSubmit={submit} className="space-y-5" aria-busy={busy}>
          <div className="grid gap-5 sm:grid-cols-[1fr_130px]">
            <Field label="F.I.Sh."><input name="student" required minLength={2} maxLength={80} autoComplete="name" placeholder="Aliyev Vali" /></Field>
            <Field label="Guruh"><input name="group_name" required maxLength={40} placeholder="KI-21" /></Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Algoritm">
              <select name="cipher" defaultValue={cipher} key={cipher}>
                <option value="chacha20">ChaCha20</option>
                <option value="salsa20">Salsa20</option>
              </select>
            </Field>
            <Field label="Tiklangan, %"><input name="recovered_pct" type="number" min={0} max={100} inputMode="numeric" placeholder="ixtiyoriy" /></Field>
          </div>
          <Field label="Tajriba">
            <select name="experiment" defaultValue="nonce_reuse">
              {Object.entries(EXPERIMENTS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </Field>
          <Field label="Xulosa" hint="10–2000 belgi">
            <textarea name="conclusion" rows={5} required minLength={10} maxLength={2000}
              placeholder="Bir xil nonce bilan C1 ⊕ C2 = P1 ⊕ P2 bo'ldi. P1 ma'lum bo'lgani uchun P2 ning 94% i tiklandi." />
          </Field>
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Veb-sayt <input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button type="submit" disabled={busy}>
              {busy && <LoaderCircle className="size-4 animate-spin" strokeWidth={1.5} aria-hidden />}
              {busy ? "Yuborilmoqda" : "Hisobotni yuborish"}
            </Button>
            <span role="status" aria-live="polite" className={`flex items-center gap-1.5 text-xs ${status?.ok ? "text-fg" : "text-accent"}`}>
              {status?.ok && <Check className="size-4" strokeWidth={1.5} aria-hidden />}
              {status?.msg}
            </span>
          </div>
        </form>
      </Card>

      <section aria-labelledby="reports-h" className="min-w-0">
        <div className="mb-4 flex items-baseline justify-between">
          <h3 id="reports-h" className="text-base font-semibold text-fg">So&apos;nggi hisobotlar</h3>
          {list && list.length > 0 && <span className="font-mono text-xs text-muted">{list.length}</span>}
        </div>
        <div className="max-h-[560px] space-y-6 overflow-y-auto pr-1" aria-live="polite" aria-busy={list === null && !loadError}>
          {loadError && (
            <div className="rounded-lg border border-line bg-surface p-6">
              <TriangleAlert className="size-5 text-accent" strokeWidth={1.5} aria-hidden />
              <p className="mt-3 text-base font-medium text-fg">Hisobotlar yuklanmadi</p>
              <p className="mt-1 text-xs text-muted">{loadError}. Internet aloqasini tekshirib, qayta urinib ko&apos;ring.</p>
              <Button variant="secondary" className="mt-5" onClick={load}>
                <RotateCcw className="size-4" strokeWidth={1.5} aria-hidden /> Qayta urinish
              </Button>
            </div>
          )}
          {list === null && !loadError && (
            <div className="space-y-6" aria-label="Yuklanmoqda">
              {[0, 1, 2].map((i) => (
                <div key={i} className="animate-pulse space-y-2.5">
                  <div className="h-3 w-40 rounded bg-subtle" />
                  <div className="h-3 w-full rounded bg-subtle" />
                  <div className="h-3 w-2/3 rounded bg-subtle" />
                </div>
              ))}
            </div>
          )}
          {list?.length === 0 && (
            <div className="rounded-lg border border-dashed border-line-strong p-8 text-center">
              <FileText className="mx-auto size-6 text-muted" strokeWidth={1.5} aria-hidden />
              <p className="mt-3 text-base font-medium text-fg">Hali hisobot yo&apos;q</p>
              <p className="mx-auto mt-1 max-w-xs text-xs text-muted">Tajribalarni bajaring va birinchi bo&apos;lib xulosangizni topshiring.</p>
            </div>
          )}
          {list?.map((r) => (
            <article key={r.id} className="border-b border-line pb-6 last:border-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs">
                <span className="font-medium text-fg">{r.student}</span>
                <span className="text-muted">{r.group_name}</span>
                <time dateTime={r.created_at} className="ml-auto font-mono text-muted">{new Date(r.created_at).toLocaleDateString("uz-UZ")}</time>
              </div>
              <p className="mt-1 text-xs text-muted">
                {EXPERIMENTS[r.experiment] ?? r.experiment} · <span className="font-mono">{r.cipher}</span>
                {r.recovered_pct !== null && <> · <span className="text-accent">{r.recovered_pct}% tiklandi</span></>}
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words text-base leading-[1.6] text-fg/85">{r.conclusion}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
