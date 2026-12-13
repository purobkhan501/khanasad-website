export default function LocaleLoading() {
  return (
    <div className="container-page py-20" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="animate-pulse">
        <div className="h-3 w-24 bg-paper-3" />
        <div className="mt-8 h-10 w-2/3 max-w-xl bg-paper-3" />
        <div className="mt-4 h-10 w-1/2 max-w-md bg-paper-3" />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index}>
              <div className="aspect-[4/3] w-full bg-paper-3" />
              <div className="mt-4 h-3 w-1/3 bg-paper-3" />
              <div className="mt-3 h-5 w-full bg-paper-3" />
              <div className="mt-2 h-5 w-4/5 bg-paper-3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
