const PRE_FOOTER_BANNER_SRCDOC = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <base target="_blank" />
  </head>
  <body style="margin:0;padding:0;overflow:hidden;display:flex;align-items:center;justify-content:center;background:transparent;">
    <script data-cfasync="false" src="https://afders.org/1/4eb16b7a4bf06b437595e29429391df0"></script>
  </body>
</html>`;

export function PreFooterSlideBanner() {
  return (
    <section
      aria-label="Sponsored Banner"
      className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6"
    >
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white/85 p-3 shadow-sm transition-all duration-300 dark:border-neutral-800 dark:bg-neutral-900/75">
        <div className="mb-1.5 flex items-center justify-between px-1">
          <span className="text-[10px] font-medium uppercase tracking-wider text-stone-400 dark:text-stone-500">
            Sponsored
          </span>
        </div>
        <iframe
          title="Pre-Footer Sponsored Banner"
          srcDoc={PRE_FOOTER_BANNER_SRCDOC}
          loading="lazy"
          scrolling="no"
          className="block h-[90px] w-full border-0"
        />
      </div>
    </section>
  );
}
