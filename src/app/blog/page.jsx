


import { getBlogPosts, blogCategories } from "@/lib/blogs";
import Navbar from "../../components/Navbar";
import BlogIndex from "../../components/blog/BlogIndex";
import Footer from "../../components/home/Footer";
import { buildMetadata, LOGO_IMAGE } from "@/lib/seo";

export const metadata = buildMetadata({
  title: { absolute: "Cocktail & Mocktail Tips | Recipes & Drink Inspiration | BarCraft" },
  description:
    "Explore cocktail tips, easy drink recipes, flavour inspiration and home bartending ideas on the BarCraft blog. Find new ways to make every pour special.",
  socialTitle: "BarCraft Blog | Cocktail & Mocktail Recipes, Mixer Guides",
  socialDescription:
    "Easy cocktail and mocktail recipes, mixer guides and home bar tips from BarCraft. Learn to make a Mojito, Piña Colada and more at home in India.",
  path: "/blog",
  image: LOGO_IMAGE,
});

export default async function BlogPage() {
  const posts = await getBlogPosts();
  const categories = blogCategories(posts);

  return (
    <main className="bg-black">
      <Navbar />
      <BlogIndex
        posts={posts}
        categories={categories}
      />
      <Footer />
    </main>
  );
}
