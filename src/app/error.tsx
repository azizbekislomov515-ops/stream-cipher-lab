"use client";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
      <p className="font-mono text-sm text-danger">Kutilmagan xato</p>
      <h1 className="mt-4 text-3xl font-semibold text-white">Nimadir noto&apos;g&apos;ri ketdi</h1>
      <p className="mt-3 text-muted">Sahifani qayta yuklab ko&apos;ring. Muammo takrorlansa, GitHub&apos;da issue oching.</p>
      <button type="button" onClick={() => retry()} className="mt-8 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-ink hover:bg-accent/90">
        Qayta urinish
      </button>
    </div>
  );
}
