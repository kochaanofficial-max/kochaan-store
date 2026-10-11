export const metadata = { title: "The Atelier" };

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-24 text-center">
      <p className="text-[10px] font-bold tracking-[0.4em] text-primary uppercase">The Atelier</p>
      <h1 className="font-display mt-5 text-4xl font-semibold md:text-6xl">
        Composed slowly. <span className="text-champagne">Worn proudly.</span>
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/55">
        KOCHAAN sources oud directly from distillers in Southeast Asia and roses from the fields of
        Taif. Every flacon is filled, sealed and numbered by hand before it reaches you — full story
        coming with the launch content.
      </p>
    </main>
  );
}
