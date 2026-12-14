const FOOTER_BANNER_SRCDOC = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <base target="_blank" />
  </head>
  <body style="margin:0;padding:0;overflow:hidden;background:transparent;">
    <script>
      atOptions = {
        'key' : 'e28a79a4ef93551de98880cf79ee1dbf',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="https://bicea.org/22/e28a79a4ef93551de98880cf79ee1dbf"></script>
  </body>
</html>`;

export function FooterAdBanner() {
  return (
    <div className="flex shrink-0 justify-center">
      <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-stone-50/70 p-2 shadow-sm transition-colors dark:border-neutral-800 dark:bg-neutral-900/60">
        <iframe
          title="Sponsored Ad Banner"
          srcDoc={FOOTER_BANNER_SRCDOC}
          width={300}
          height={250}
          loading="lazy"
          scrolling="no"
          className="block h-[250px] w-[300px] border-0"
        />
      </div>
    </div>
  );
}
