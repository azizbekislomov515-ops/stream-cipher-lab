// Supabase PostgREST — kutubxonasiz. Himoya serverda: RLS (faqat select/insert) + CHECK cheklovlari.
const URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/lab_reports`;
const headers = { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "", "Content-Type": "application/json" };

export const EXPERIMENTS = {
  nonce_reuse: "Nonce takrorlanishi (ma'lum ochiq matn)",
  crib_drag: "Crib-dragging",
  bit_flip: "Bit-flipping (malleability)",
  diffusion: "Diffuziya / ko'chki effekti",
  birthday: "Nonce to'qnashuvi (tug'ilgan kun)",
} as const;

export type NewReport = {
  student: string;
  group_name: string;
  cipher: "salsa20" | "chacha20";
  experiment: keyof typeof EXPERIMENTS;
  recovered_pct: number | null;
  conclusion: string;
};
export type Report = NewReport & { id: number; created_at: string };

async function check(r: Response) {
  if (r.ok) return r.json();
  const body = await r.json().catch(() => ({}));
  throw new Error(body.code === "23514" ? "Maydonlar talabga javob bermaydi (xulosa kamida 10 belgi)" : body.message ?? `Xato: HTTP ${r.status}`);
}

export const listReports = (): Promise<Report[]> =>
  fetch(`${URL}?select=*&order=created_at.desc&limit=30`, { headers, cache: "no-store" }).then(check);

export const addReport = (r: NewReport): Promise<Report[]> =>
  fetch(URL, { method: "POST", headers: { ...headers, Prefer: "return=representation" }, body: JSON.stringify(r) }).then(check);
