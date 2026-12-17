const BackgroundWatermark = () => (
  <div
    aria-hidden="true"
    className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden flex items-center justify-center"
  >
    {/* Subtle OTT ambient radial glows */}
    <div className="absolute -top-44 left-1/2 -translate-x-1/2 w-[760px] max-w-[120vw] h-[380px] rounded-full bg-stream-accent/[0.08] dark:bg-stream-accent/[0.09] blur-[140px]" />
    <div className="absolute bottom-0 right-0 w-[440px] max-w-[90vw] h-[440px] rounded-full bg-indigo-500/[0.05] dark:bg-indigo-500/[0.045] blur-[130px]" />

    {/* Center ambient highlight behind watermark */}
    <div className="absolute w-[320px] sm:w-[560px] lg:w-[760px] max-w-[92vw] h-[140px] sm:h-[200px] rounded-full bg-stream-accent/[0.07] dark:bg-stream-accent/[0.11] blur-[95px] -rotate-12" />

    {/* Single responsive background watermark */}
    <span className="watermark-highlight font-black uppercase tracking-[0.22em] text-center whitespace-nowrap text-zinc-900/[0.09] dark:text-white/[0.1] text-3xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[7.25rem] -rotate-12 px-4 transition-colors duration-200">
      THE BEGINNERS
    </span>
  </div>
);

export default BackgroundWatermark;
