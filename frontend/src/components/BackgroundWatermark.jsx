const BackgroundWatermark = () => (
  <div
    aria-hidden="true"
    className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden flex items-center justify-center"
  >
    {/* Subtle OTT ambient radial glow */}
    <div className="absolute -top-44 left-1/2 -translate-x-1/2 w-[760px] max-w-[120vw] h-[380px] rounded-full bg-stream-accent/[0.06] blur-[140px]" />
    <div className="absolute bottom-0 right-0 w-[440px] max-w-[90vw] h-[440px] rounded-full bg-indigo-500/[0.035] blur-[130px]" />

    {/* Single responsive background watermark */}
    <span className="font-black uppercase tracking-[0.22em] text-center whitespace-nowrap text-zinc-900/[0.04] dark:text-white/[0.04] text-3xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[7.25rem] -rotate-12 px-4">
      THE BEGINNERS
    </span>
  </div>
);

export default BackgroundWatermark;
