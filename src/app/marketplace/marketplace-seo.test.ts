import { fetchQuery } from "convex/nextjs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MarketplaceListingPage, { generateMetadata } from "./[slug]/page";
import MarketplacePage from "./page";
import { GET as marketplaceSitemap } from "./sitemap.xml/route";

vi.mock("convex/nextjs", () => ({ fetchQuery: vi.fn() }));
vi.mock("convex/react", () => ({
  useAction: vi.fn(),
  useMutation: vi.fn(),
  usePaginatedQuery: () => ({ status: "LoadingFirstPage", results: [] }),
  useQuery: vi.fn(),
}));
vi.mock("@clerk/nextjs", () => ({ useAuth: () => ({ isLoaded: false }) }));
vi.mock("@/components/generated-studio", () => ({ GeneratedStudio: () => null }));
vi.mock("@/components/site-header", () => ({ SiteHeader: () => null }));
vi.mock("@/components/site-footer", () => ({ SiteFooter: () => null }));

const fetchPublicListings = vi.mocked(fetchQuery);
const listing = {
  _id: "listing-1",
  slug: "test-mascot",
  name: "Test Mascot",
  tagline: "A mascot for a product demo",
  description: "An animated companion for your onboarding flow.",
  category: "productivity",
  accent: "#ffac38",
  gestureCount: 8,
  previewSvg: "<svg id=\"browser-preview\"/>",
  pack: {
    product: "Onboarding App",
    themes: { primary: {}, midnight: {} },
    gestures: ["Wave", "Loading", "Wave", "Celebrate", "Think", "Retry", "Idle", "Sleep"].map(
      (label) => ({ label, svg: "<svg id=\"interactive-pack-data\"/>" })
    ),
  },
};

const listingProps = () => ({ params: Promise.resolve({ slug: listing.slug }) });

describe("Marketplace search rendering", () => {
  beforeEach(() => {
    fetchPublicListings.mockReset();
  });

  it("renders the first page of listing links before the browser subscribes", async () => {
    fetchPublicListings.mockResolvedValue({ page: [listing] });

    const element = await MarketplacePage();
    const html = renderToStaticMarkup(element);

    expect(html).toContain('href="/marketplace/test-mascot"');
    expect(html).toContain("Test Mascot");
    expect(html).not.toContain("browser-preview");
    expect(fetchPublicListings).toHaveBeenCalledWith(expect.anything(), {
      paginationOpts: { cursor: null, numItems: 24 },
    });
  });

  it("renders listing-specific metadata and a summary without embedding the pack", async () => {
    fetchPublicListings.mockResolvedValue(listing);

    const meta = await generateMetadata(listingProps());
    const element = await MarketplaceListingPage(listingProps());
    const html = renderToStaticMarkup(element);

    expect(meta.title).toBe("Test Mascot Animated SVG Mascot Pack");
    expect(meta.description).toBe(
      `${listing.description} Productivity mascot pack with 8 animated SVG poses.`
    );
    expect(meta.alternates?.canonical).toBe("/marketplace/test-mascot");
    expect(html).toContain("Test Mascot</h1>");
    expect(html).toContain(listing.description);
    expect(html).toContain("Inside the Test Mascot pack");
    expect(html).toContain("Onboarding App");
    expect(html).toContain("Wave, Loading, Celebrate, Think, Retry, and Idle");
    expect(html).not.toContain("Sleep");
    expect(html).toContain('href="/blog/add-animated-svg-mascot-to-web-app"');
    expect(html).toContain('href="/terms#marketplace"');
    expect(html).not.toContain("interactive-pack-data");
    expect(Object.keys(element.props).sort()).toEqual([
      "description", "details", "gestureCount", "name", "slug",
    ]);
  });

  it("returns a 404 for an unavailable listing", async () => {
    fetchPublicListings.mockResolvedValue(null);

    await expect(MarketplaceListingPage(listingProps())).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });

  it("propagates backend failures instead of treating them as missing listings", async () => {
    const failure = new Error("Convex unreachable");
    fetchPublicListings.mockRejectedValue(failure);

    await expect(MarketplaceListingPage(listingProps())).rejects.toBe(failure);
  });

  it("publishes all available listing URLs across catalog pages", async () => {
    fetchPublicListings
      .mockResolvedValueOnce({ page: [{ slug: "first-pack" }], isDone: false, continueCursor: "next" })
      .mockResolvedValueOnce({ page: [{ slug: "older-pack" }], isDone: true });

    const response = await marketplaceSitemap();
    const xml = await response.text();

    expect(response.headers.get("Content-Type")).toContain("application/xml");
    expect(xml).toContain("<loc>https://www.appmascot.ai/marketplace/first-pack</loc>");
    expect(xml).toContain("<loc>https://www.appmascot.ai/marketplace/older-pack</loc>");
    expect(fetchPublicListings).toHaveBeenLastCalledWith(expect.anything(), {
      paginationOpts: { cursor: "next", numItems: 12 },
    });
  });
});
