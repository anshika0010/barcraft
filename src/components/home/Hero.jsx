import { getImageProps } from "next/image";
import HeroSlider from "@/components/home/HeroSlider";

// Desktop shows the wide banner with the text over it; phones and tablets get the
// tall banner with the text below it, so it doesn't cover the bottle and glass.
// <picture> makes the browser download only the banner for the current screen.
function HeroBanner() {
  const alt = "BarCraft Mojito Cocktail Mixer";
  const common = {
    alt,
    sizes: "100vw",
    // Not `preload`: that would fetch both banners. These load the visible one first.
    loading: "eager",
    fetchPriority: "high",
  };

  const {
    props: { srcSet: desktop },
  } = getImageProps({
    ...common,
    src: "/home/barcraft-img.jpeg",
    width: 6332,
    height: 3568,
  });

  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({
    ...common,
    src: "/home/hero-banner-mobile.jpeg",
    width: 1600,
    height: 2800,
  });

  return (
    <picture>
      {/* Same breakpoint as Tailwind's `lg` */}
      <source media="(min-width: 1024px)" srcSet={desktop} />
      <source srcSet={mobile} />
      <img
        {...rest}
        alt={alt}
        className="
          block
          h-auto
          w-full
          lg:absolute
          lg:inset-0
          lg:h-full
          lg:object-cover
          lg:object-center
        "
      />
    </picture>
  );
}

// `banners` come from the admin's banner API (src/lib/banners.js) and are shown
// as an image-only slider. Without any (API down or none active) the built-in
// banner below is shown instead.
// Phones/tablets: a one-column grid where the heading shares the banner's cell
// (sitting on its bottom edge) and the paragraph gets the row below.
// Desktop: the banner fills the section and both texts sit over it on the left.
export default function Hero({ banners = [] }) {
  if (banners.length) return <HeroSlider banners={banners} />;

  return (
    <section className="relative grid w-full grid-cols-1 overflow-hidden bg-black lg:block lg:aspect-[16/9]">
      {/* Background */}
      <div className="relative col-start-1 row-start-1 lg:absolute lg:inset-0">
        <HeroBanner />

        {/* Readability fade behind the heading on smaller screens */}
      </div>

      {/* Content: `contents` lets the heading and paragraph join the grid below lg */}
      <div className="contents lg:absolute lg:left-[28px] lg:top-1/2 lg:z-10 lg:block lg:w-[620px] lg:-translate-y-1/2">
          {/* Heading */}
          {/* <h1
            className="
              relative
              z-10
              col-start-1
              row-start-1
              self-end
              px-4
              pb-6
              sm:px-6
              sm:pb-8
              lg:p-0
              font-movault
              uppercase
              text-brand-yellow
              font-normal
            "
          >
            <span
              className="
                block
                text-[clamp(40px,6.46vw,93.01px)]
                leading-[0.88]
              "
            >
              Craft Your
            </span>

            <span
              className="
                mt-[8px]
                block
                whitespace-nowrap
                text-[clamp(64px,12.2vw,175.89px)]
                leading-[0.78]
              "
            >
             Perfect Cocktail
            </span>
          </h1> */}

          {/* Description */}
          {/* <p
            className="
                col-start-1
                row-start-2
                max-w-[505px]
                px-4
                pb-10
                pt-2
                sm:px-6
                sm:pb-12
                lg:mt-[38px]
                lg:p-0
                font-sf-pro
                text-[15px]
                font-medium
                leading-[20px]
                sm:text-[17px]
                lg:text-[18.33px]
                lg:leading-[22px]
                text-white
            "
            >
           Great drinks don&apos;t need a bar. BarCraft cocktail mixers bring the taste of a classic mojito, cosmopolitan or moscow mule to your glass in a few easy steps. Add ice, pour your mixer, and finish with a garnish. Add your favourite spirit if you like, or keep it zero-proof.
          </p> */}
      </div>
    </section>
  );
}
