"use client";

import { REPO_URL } from "@/lib/site";
import { Button, buttonClass } from "@/components/ui";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-[720px] px-5 py-32 sm:px-8">
      <p className="font-mono text-xs text-accent">Kutilmagan xato</p>
      <h1 className="mt-5 font-display text-4xl tracking-[-0.02em] text-fg">Nimadir noto&apos;g&apos;ri ketdi</h1>
      <p className="mt-5 max-w-md text-lg leading-[1.6] text-muted">
        Sahifani qayta yuklab ko&apos;ring. Muammo takrorlansa, GitHub&apos;da qisqacha yozib qoldiring.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-8">
        <Button onClick={() => retry()}>Qayta urinish</Button>
        <a href={`${REPO_URL}/issues/new`} target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>Muammo haqida yozish</a>
      </div>
    </div>
  );
}
