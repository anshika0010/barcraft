import { STORE_ORIGIN } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";

const headingFont = Playfair_Display({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-heading",
});

function getImageUrl(image) {
  if (!image || image === "NULL") return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${STORE_ORIGIN}${image.startsWith("/") ? "" : "/"}${image}`;
}

function formatDate(date) {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function formatArticleContent(content) {
  if (!content) return "";

  return (
    content
      // Remove formatting pasted from Word / Google Docs (cause of justified gaps)
      .replace(/<[^>]+>/g, (tag) =>
        tag.replace(/\s(?:style|align)\s*=\s*(?:"[^"]*"|'[^']*')/gi, "")
      )
      // Non-breaking spaces stop lines from wrapping naturally
      .replace(/&nbsp;|\u00a0/g, " ")
      // Treat a short, bold-only line as a section heading
      .replace(
        /<(p|div)\b[^>]*>\s*(?:<span\b[^>]*>\s*)*<(strong|b)\b[^>]*>((?:(?!<\/?(?:p|div|strong|b)\b)[\s\S]){1,150}?)<\/\2>\s*(?:<\/span>\s*)*(?:<br\s*\/?>\s*)?<\/\1>/gi,
        "<h2>$3</h2>"
      )
      // Numbered headings ("1. Vodka...") become smaller point headings
      .replace(
        /<(h[1-6])\b[^>]*>((?:\s|<[^>]+>)*\d+[.)][\s\S]*?)<\/\1>/gi,
        "<h3>$2</h3>"
      )
      // Table cells must never be styled as headings
      .replace(/<table\b[\s\S]*?<\/table\s*>/gi, (table) =>
        table.replace(/<(\/?)h[1-6]\b[^>]*>/gi, "<$1strong>")
      )
      // FAQ questions become smaller than the FAQ section title
      .replace(/(frequently\s+asked\s+questions|\bFAQs?\b)[\s\S]*$/i, (faq) =>
        faq.replace(
          /<(h[1-6])\b[^>]*>((?:(?!<\/h[1-6])[\s\S])*?\?(?:\s|<[^>]+>)*?)<\/\1>/gi,
          "<h4>$2</h4>"
        )
      )
      // Let wide tables scroll on mobile
      .replace(/<table\b/gi, '<div class="blog-table-wrapper"><table')
      .replace(/<\/table\s*>/gi, "</table></div>")
  );
}

const articleStyles = [
  // Spacing fix: overrides any justify / word-spacing from global CSS
  "[&_*]:!text-left [&_*]:![word-spacing:normal] [&_*]:![letter-spacing:normal]",
  "break-words hyphens-none",
  // Headings: white, with numbered points smaller than section headings
  "[&_:is(h1,h2,h3,h4,h5,h6)]:![font-family:var(--font-heading),serif] [&_:is(h1,h2,h3,h4,h5,h6)]:font-bold [&_:is(h1,h2,h3,h4,h5,h6)]:!leading-[1.2] [&_:is(h1,h2,h3,h4,h5,h6)]:![letter-spacing:normal]",
  "[&_:is(h1,h2,h3,h4,h5,h6)]:!text-white [&_:is(h1,h2,h3,h4,h5,h6)_*]:!text-white",
  "[&_:is(h1,h2)]:mt-12 [&_:is(h1,h2)]:mb-5 [&_:is(h1,h2)]:!text-[30px] max-[640px]:[&_:is(h1,h2)]:!text-[22px]",
  "[&_:is(h3,h5,h6)]:mt-9 [&_:is(h3,h5,h6)]:mb-3 [&_:is(h3,h5,h6)]:!text-[25px] max-[640px]:[&_:is(h3,h5,h6)]:!text-[18px]",
  // FAQ questions: normal casing, small and close to their answers
  "[&_h4]:!normal-case [&_h4]:mt-7 [&_h4]:mb-2 [&_h4]:!text-[20px] max-[640px]:[&_h4]:!text-[17px]",
  // Text and lists
  "[&_p]:mb-5 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-2",
  "[&_strong]:text-white [&_a]:text-[#FFD400] [&_a]:underline [&_a]:underline-offset-4",
  "[&_img]:my-8 [&_img]:h-auto [&_img]:max-w-full",
  "[&_blockquote]:my-8 [&_blockquote]:border-l-4 [&_blockquote]:border-[#FFD400] [&_blockquote]:pl-5",
  // Tables
  "[&_.blog-table-wrapper]:my-8 [&_.blog-table-wrapper]:overflow-x-auto",
  "[&_table]:w-full [&_table]:border-collapse [&_:is(th,td)]:border [&_:is(th,td)]:border-white/15 [&_:is(th,td)]:px-4 [&_:is(th,td)]:py-3 [&_th]:text-[#FFD400]",
  // Smaller table text
  "[&_table]:min-w-[560px] [&_table_*]:!text-[15px] [&_table_*]:!leading-[1.5] [&_:is(th,td)]:align-top [&_table_p]:!m-0",
  "max-[640px]:[&_table_*]:!text-[13px]",
  // No extra gap at the start or end
  "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
].join(" ");

const container = "mx-auto w-full max-w-[1240px]";
const gutter = "px-5 sm:px-8";

function SideItem({ label, children }) {
  return (
    <div className="mt-6">
      <p className="font-sf-pro text-[13px] text-white/50">{label}</p>
      <p className="mt-1 font-sf-pro text-[16px] text-white">{children}</p>
    </div>
  );
}

export default function BlogDetail({ post }) {
  const imageUrl = getImageUrl(post?.image);
  const articleContent = formatArticleContent(post?.content);
  const date = formatDate(post?.date);

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className={`${gutter} pb-10 pt-[88px] md:pb-14 md:pt-[118px]`}>
        <div className={container}>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-sf-pro text-[14px] text-white/60 transition-colors hover:text-[#FFD400]"
          >
            <span aria-hidden="true">←</span> Back to blog
          </Link>

          {post?.category && (
            <div className="mt-6">
              <span className="inline-block bg-[#FFD400] px-3.5 py-2 font-sf-pro text-[13px] font-bold uppercase leading-none text-black">
                {post.category}
              </span>
            </div>
          )}

          <h1 className="mt-5 max-w-[1000px] text-balance font-movault text-[clamp(44px,8vw,96px)] uppercase leading-[0.9] tracking-[1px] text-[#FFD400]">
            {post?.title}
          </h1>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-sf-pro text-[15px] text-white/65">
            {post?.author && <span>By {post.author}</span>}
            {date && <time dateTime={String(post.date)}>{date}</time>}
          </div>
        </div>
      </header>

      {/* Hero image */}
      {imageUrl && (
        <div className={gutter}>
          <div className={`${container} relative aspect-[2/0.95] overflow-hidden`}>
            <Image
              src={imageUrl}
              alt={post?.title || "Blog image"}
              fill
              priority
              sizes="(max-width: 1304px) 100vw, 1240px"
              className="object-contain"
            />
          </div>
        </div>
      )}

      {/* Content */}
      <section className={`${gutter} pb-20 pt-12 md:pb-28 md:pt-16`}>
        <div className={`${container} grid gap-12 lg:grid-cols-[minmax(0,760px)_minmax(0,1fr)] lg:gap-20`}>
          <article
            className={`blog-content min-w-0 font-sf-pro text-[16px] leading-[1.75] text-white/85 md:text-[18px] ${articleStyles} ${headingFont.variable}`}
            dangerouslySetInnerHTML={{ __html: articleContent }}
          />

          <aside className="h-fit border-t border-white/20 pt-5 lg:sticky lg:top-28">
            <p className="font-movault text-[30px] uppercase leading-none text-[#FFD400]">
              Barcraft
            </p>
            <p className="mt-3 max-w-[300px] font-sf-pro text-[14px] leading-normal text-white/55">
              Crafted cocktail mixers made to bring the character of a
              well-crafted cocktail to every pour.
            </p>

            {post?.category && <SideItem label="Category">{post.category}</SideItem>}
            {post?.author && <SideItem label="Author">{post.author}</SideItem>}
          </aside>
        </div>
      </section>

      {/* Footer link */}
      <nav className={`${gutter} border-t border-white/10 py-7`}>
        <div className={container}>
          <Link
            href="/blog"
            className="inline-flex items-center gap-3 font-movault text-[30px] uppercase leading-none text-[#FFD400] transition-transform hover:translate-x-1"
          >
            <span aria-hidden="true">←</span> All articles
          </Link>
        </div>
      </nav>
    </main>
  );
}