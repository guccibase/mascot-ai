"use client";

import Image from "next/image";
import { useState } from "react";

export function SvgMascotDemo() {
  const [open, setOpen] = useState(false);

  return (
    <details
      id="lyra-motion-demo"
      className="mt-10 scroll-mt-24 rounded-2xl border border-white/15 bg-white/[0.04]"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer rounded-2xl px-5 py-4 font-semibold text-[var(--brand-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]">
        Preview Lyra’s animated SVG
      </summary>
      <div className="px-5 pb-5">
        <p className="text-sm text-white/75">
          Close the preview to stop the animation. If you’ve enabled reduced
          motion, you’ll see the still version.
        </p>
        {open && (
          <picture className="mx-auto mt-4 block w-full max-w-[168px]">
            <source
              type="image/svg+xml"
              media="(prefers-reduced-motion: no-preference)"
              srcSet="/previews/lyra.svg"
            />
            <Image
              unoptimized
              src="/previews/lyra-still.svg"
              width={168}
              height={208}
              alt="Lyra, a lyrebird speech coach with a fan of waveform feathers"
              className="h-auto w-full"
            />
          </picture>
        )}
      </div>
    </details>
  );
}
