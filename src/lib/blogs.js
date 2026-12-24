// Blogs from the store backend (STORE_API_BASE), used by the blog pages, the
// homepage section and the sitemap. Server-only: these run during rendering.
import { productsApiUrl } from "@/lib/api";

// Category name -> id used for filtering, e.g. "Beverage Guides" -> "beverage-guides"
const categoryId = (name = "") =>
  String(name).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Backend blog -> the shape the blog components expect
export function toPost(blog) {
  const category = blog.category || "";
  return {
    id: blog.id,
    slug: blog.slug,
    title: blog.title || "",
    excerpt: blog.excerpt || "",
    image: blog.featuredImage || "",
    content: blog.content || "",
    author: blog.author || "",
    date: blog.publishedAt || blog.createdAt || null,
    updatedAt: blog.updatedAt || null,
    categoryId: category ? categoryId(category) : "",
    category,
  };
}

// Published blogs, newest first
export async function getBlogPosts({ limit = 100, revalidate = 60 } = {}) {
  try {
    const response = await fetch(productsApiUrl(`blogs?limit=${limit}`), { next: { revalidate } });
    if (!response.ok) throw new Error(`Blogs API failed: ${response.status}`);

    const data = await response.json();
    if (!data.success || !Array.isArray(data.blogs)) return [];
    return data.blogs.filter((blog) => blog.slug).map(toPost);
  } catch (error) {
    console.error("BLOG API ERROR:", error);
    return [];
  }
}

// One published blog by slug, or null if there's none
export async function getBlogPost(slug, { revalidate = 60 } = {}) {
  const response = await fetch(productsApiUrl(`blogs/${encodeURIComponent(slug)}`), {
    next: { revalidate },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Blog API failed: ${response.status}`);

  const data = await response.json();
  return data.success && data.blog ? toPost(data.blog) : null;
}

// Categories that have at least one published blog
export function blogCategories(posts) {
  const seen = new Map();
  for (const post of posts) {
    if (post.categoryId && !seen.has(post.categoryId)) {
      seen.set(post.categoryId, { id: post.categoryId, name: post.category, slug: post.categoryId });
    }
  }
  return [...seen.values()];
}
