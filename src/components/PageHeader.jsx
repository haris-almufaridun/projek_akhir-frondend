export default function PageHeader({ title, subtitle, compact = false }) {
  return (
    <section
      className={`hero-gradient relative isolate overflow-hidden text-white ${
        compact ? "py-12" : "py-16"
      }`}
    >
      <div className="hero-stars absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-6xl px-6 text-center">
        <h1 className="text-3xl font-extrabold md:text-4xl">{title}</h1>
        {subtitle && <p className="mx-auto mt-2 max-w-2xl text-primary-50/90">{subtitle}</p>}
      </div>
    </section>
  );
}
