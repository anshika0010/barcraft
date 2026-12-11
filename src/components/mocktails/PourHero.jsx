// Full-width looping video under the site header. The browser plays the first
// source it can decode: the H.264 MP4 works everywhere; the original HEVC .MOV
// only plays in Safari and some Chrome/Edge setups, so it is the fallback.
export default function PourHero() {
  return (
    // Top padding = navbar height, so the solid black bar doesn't cover the top of the video
    <section className="relative w-full overflow-hidden bg-black pt-[64px] md:pt-[86px]">
      <h1 className="sr-only">BarCraft Mocktail Mixers: pour your mood</h1>
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="block aspect-video h-auto w-full object-cover"
      >
        <source src="/hero-video.mp4" type="video/mp4" />
        <source src="/hero-video.mp4" />
      </video>
    </section>
  );
}
