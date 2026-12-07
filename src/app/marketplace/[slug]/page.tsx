import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MARKETPLACE_CATEGORY_LABELS } from "@/lib/marketplace/format";
import { buildPageMetadata } from "@/lib/seo";
import { api } from "../../../../convex/_generated/api";
import { MarketplaceListingPreview } from "./listing-preview";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const poseList = new Intl.ListFormat("en", { style: "long", type: "conjunction" });

// Keep the pack out of the initial response. Only the live browser query
// supplies data to the interactive preview.
const getListingSummary = cache(async (slug: string) => {
  const listing = await fetchQuery(api.marketplace.getBySlug, { slug });
  if (listing === null) notFound();

  const { name, gestureCount, pack } = listing;
  const description = listing.description.trim() || listing.tagline.trim();
  const category = MARKETPLACE_CATEGORY_LABELS[listing.category];
  const poseLabels = pack.gestures.map(({ label }) => label.trim()).filter(Boolean);
  const featuredPoses = [...new Set(poseLabels)].slice(0, 6);

  return {
    preview: {
      slug: listing.slug,
      name,
      description:
        description || `Preview the themes and animated SVG gestures in the ${name} mascot pack.`,
      gestureCount,
    },
    description,
    category,
    appType: pack.product?.trim(),
    featuredPoses,
    themeCount: Object.keys(pack.themes).length,
  };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingSummary(slug);
  const { name, gestureCount } = listing.preview;
  const poseLabel = gestureCount === 1 ? "pose" : "poses";
  return buildPageMetadata({
    title: `${name} Animated SVG Mascot Pack`,
    description: [
      listing.description,
      `${listing.category} mascot pack with ${gestureCount} animated SVG ${poseLabel}.`,
    ]
      .filter(Boolean)
      .join(" "),
    path: `/marketplace/${listing.preview.slug}`,
  });
}

export default async function MarketplaceListingPage({ params }: Props) {
  const { slug } = await params;
  const listing = await getListingSummary(slug);
  const facts = [
    { label: "App category", value: listing.category },
    { label: "Designed for", value: listing.appType },
    { label: "Featured poses", value: poseList.format(listing.featuredPoses) },
    { label: "Color themes", value: listing.themeCount },
  ].filter(({ value }) => Boolean(value));

  return (
    <MarketplaceListingPreview
      {...listing.preview}
      details={
        <section
          aria-labelledby="pack-details-heading"
          className="mx-auto max-w-6xl px-5 py-10 sm:px-8"
        >
          <h2
            id="pack-details-heading"
            className="font-[family-name:var(--font-display)] text-2xl font-semibold"
          >
            Inside the {listing.preview.name} pack
          </h2>
          <dl className="mt-4 grid max-w-3xl gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1 text-[var(--brand-muted)]">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[var(--brand-muted)]">
            A remix purchase unlocks one session to create your own version.
            A buy-to-own purchase removes the pack from future sale.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[var(--brand-accent)]">
            <Link
              href="/blog/add-animated-svg-mascot-to-web-app"
              className="underline underline-offset-4"
            >
              Use an animated SVG mascot in your app
            </Link>
            <Link href="/terms#marketplace" className="underline underline-offset-4">
              Read the marketplace licenses
            </Link>
          </div>
        </section>
      }
    />
  );
}
