"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { Loader2 } from "lucide-react";
import { GeneratedStudio } from "@/components/generated-studio";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StudioPageSkeleton } from "@/components/skeletons";
import { useMascotPersistence } from "@/hooks/use-mascot-persistence";
import { toGeneratedMascot } from "@/lib/mascot-pack";
import { ownedStudioCapabilitiesForSource } from "@/lib/studio-capabilities";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { GeneratedMascot, MascotModelId } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
};

export default function LibraryMascotPage({ params }: Props) {
  const { id } = use(params);
  return <LibraryStudio key={id} mascotId={id as Id<"mascots">} />;
}

function LibraryStudio({ mascotId }: { mascotId: Id<"mascots"> }) {
  const saved = useQuery(api.mascots.getMine, { mascotId });
  const { saving, setMeta, persistSafe } = useMascotPersistence(mascotId);
  const [editedPack, setPack] = useState<GeneratedMascot | null>(null);
  const savedPack = saved?.pack;
  const pack = useMemo(() => {
    if (!savedPack) return null;
    if (editedPack) return editedPack;
    try {
      return toGeneratedMascot(savedPack);
    } catch {
      return null;
    }
  }, [savedPack, editedPack]);

  useEffect(() => {
    if (!saved) return;
    setMeta({
      look: saved.look,
      productContext: saved.productContext,
      personality: saved.personality,
      model: saved.model,
    });
  }, [saved, setMeta]);

  if (saved === undefined) {
    return <StudioPageSkeleton variant="site-header" />;
  }

  if (saved === null || !pack) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0a0e18] text-white">
        <p>Mascot not found</p>
        <Link href="/library" className="text-[var(--brand-accent)] underline">
          Back to library
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[var(--brand-bg)] text-[var(--brand-ink)]">
      <SiteHeader />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-5 py-3 sm:px-8">
        <Link
          href="/library"
          className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10"
        >
          ← Library
        </Link>
        <Link
          href={`/library/${mascotId}/remix`}
          className="rounded-full border border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--brand-accent)] hover:bg-[var(--brand-accent)]/20"
        >
          Remix
        </Link>
        {saving && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--brand-muted)]">
            <Loader2 className="size-3 animate-spin" />
            Saving…
          </span>
        )}
      </div>
      <GeneratedStudio
        mascot={pack}
        look={saved.look}
        model={(saved.model as MascotModelId | undefined) ?? undefined}
        mascotId={mascotId}
        capabilities={ownedStudioCapabilitiesForSource(saved.source)}
        onMascotChange={(next) => {
          setPack(next);
          persistSafe(next);
        }}
        fullPage
      />
      <SiteFooter />
    </div>
  );
}
