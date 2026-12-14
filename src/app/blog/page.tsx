import Link from "next/link";
import { BlogCard } from "@/components/blog/blog-card";
import { BlogShell } from "@/components/blog/blog-shell";
import { JsonLd } from "@/components/json-ld";
import { blogPath, getAllPosts } from "@/lib/blog";
import { blogIndexJsonLd } from "@/lib/blog-seo";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "App Mascot Design Guides & Examples",
  description:
    "Explore how apps use mascots like Duo, Freddie, and Wumpus, then learn to design and integrate animated SVG characters in your own app.",
  path: "/blog",
});

const examples = [
  {
    slug: "duolingo-duo-mascot-review",
    name: "Duolingo’s Duo",
    state: "Practice reminders",
    takeaway: "Use a familiar expression to bring continuity to reminders and streak milestones.",
    studio: "/studio/bud",
    pose: "Open Bud’s studio and choose Alarm!",
  },
  {
    slug: "mailchimp-freddie-mascot-review",
    name: "Mailchimp’s Freddie",
    state: "Send confirmation",
    takeaway: "Save a celebratory gesture for the moment a user finishes an important action.",
    studio: "/studio/lyra",
    pose: "Open Lyra’s studio and choose Bravo",
  },
  {
    slug: "discord-wumpus-mascot-review",
    name: "Discord’s Wumpus",
    state: "Empty states",
    takeaway: "Use a friendly pose beside text that explains what the user can do next.",
    studio: "/studio/fanous",
    pose: "Open Fanous’s studio and choose Wave",
  },
];

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const publishedSlugs = new Set(posts.map(({ slug }) => slug));
  const publishedExamples = examples.filter(({ slug }) => publishedSlugs.has(slug));

  return (
    <BlogShell>
      <JsonLd data={blogIndexJsonLd(posts)} />
      <header className="max-w-3xl">
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight sm:text-6xl">
          App mascot design guides and examples
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-white/75">
          See how real apps use mascots in onboarding, notifications, and empty
          states. Then build an animated character for your own product.
        </p>
      </header>

      {publishedExamples.length > 0 && (
        <section aria-labelledby="examples-by-state" className="mt-10 max-w-4xl">
          <h2 id="examples-by-state" className="text-2xl font-semibold tracking-tight">
            App mascot examples by screen
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {publishedExamples.map(({ slug, name, state, takeaway, studio, pose }) => (
              <li key={slug} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <h3 className="font-semibold">{state}</h3>
                <p className="mt-1 text-sm text-white/75">{takeaway}</p>
                <Link
                  href={blogPath(slug)}
                  className="mt-2 inline-block text-sm font-semibold text-[var(--brand-accent)] underline underline-offset-4"
                >
                  {name}
                </Link>
                <p className="mt-2 text-sm">
                  <Link href={studio} className="text-white/80 underline underline-offset-4 hover:text-white">
                    {pose}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
          {publishedSlugs.has("add-animated-svg-mascot-to-web-app") && (
            <p className="mt-4 text-sm text-white/75">
              Chosen a gesture?{" "}
              <Link
                href={blogPath("add-animated-svg-mascot-to-web-app")}
                className="font-semibold text-[var(--brand-accent)] underline underline-offset-4"
              >
                Add the animated SVG to your web app
              </Link>
              .
            </p>
          )}
        </section>
      )}

      {posts.length === 0 ? (
        <p className="mt-14 text-white/60">No posts yet. Check back soon.</p>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </BlogShell>
  );
}
