import { fetchQuery } from "convex/nextjs";
import { buildPageMetadata } from "@/lib/seo";
import { api } from "../../../convex/_generated/api";
import { MarketplaceCatalog } from "./marketplace-catalog";

export const metadata = buildPageMetadata({
  title: "Animated SVG Mascot Marketplace",
  description:
    "Browse ready-made animated SVG mascot packs. Preview themes, gestures, and parts, then remix or buy to own.",
  path: "/marketplace",
});

// Listings can become unavailable during checkout or after publication.
export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

export default async function MarketplacePage() {
  const { page } = await fetchQuery(api.marketplace.listAvailable, {
    paginationOpts: { cursor: null, numItems: PAGE_SIZE },
  });
  const initialListings = page.map(
    ({ _id, slug, name, tagline, category, accent }) => ({
      _id,
      slug,
      name,
      tagline,
      category,
      accent,
    })
  );

  return (
    <MarketplaceCatalog initialListings={initialListings} pageSize={PAGE_SIZE} />
  );
}
