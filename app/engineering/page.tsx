import type { Metadata } from "next";
import { blogPosts, postDate } from "../blog/posts";
import { industrialWorldModelsSlug } from "../blog/posts/industrial-world-models";
import EngineeringIndex, { type EngineeringEntry } from "./engineering-index";

const description = "Engineering notes on physical simulation, scientific AI, and the systems behind Shodh’s research.";

export const metadata: Metadata = {
  title: "Engineering | Shodh AI",
  description,
  alternates: { canonical: "/engineering" },
  openGraph: {
    title: "Engineering | Shodh AI",
    description,
    url: "/engineering",
    type: "website",
  },
};

export default function BlogIndex() {
  const posts: EngineeringEntry[] = blogPosts.map(({ slug, topic, title, description, date }) => ({
    slug,
    topic,
    title,
    description,
    date,
    dateLabel: postDate.format(new Date(date)),
  }));
  const featured = posts.find((post) => post.slug === industrialWorldModelsSlug);
  const notes = posts
    .filter((post) => post !== featured)
    .sort((a, b) => b.date.localeCompare(a.date));

  return <EngineeringIndex featured={featured} notes={notes} description={description} />;
}
