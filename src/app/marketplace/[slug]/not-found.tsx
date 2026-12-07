import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ListingUnavailable() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[var(--brand-bg)] px-6 py-12 text-center text-[var(--brand-ink)]">
      <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
        This mascot is unavailable
      </h1>
      <p className="mt-3 max-w-sm text-[var(--brand-muted)]">
        Explore other mascot packs and try their gestures in the studio.
      </p>
      <Link
        href="/marketplace"
        className={cn(buttonVariants(), "mt-6 min-h-11 bg-[var(--brand-accent)] px-5 text-[#12141c] hover:bg-[var(--brand-accent)]/90")}
      >
        Browse available mascots
      </Link>
    </main>
  );
}
