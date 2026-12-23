type ModulePageProps = {
  title: string;
  description: string;
  nextSteps: string[];
};

export function ModulePage({ title, description, nextSteps }: ModulePageProps) {
  return (
    <section className="max-w-3xl">
      <h1 className="font-serif text-3xl text-ink">{title}</h1>
      <p className="mt-3 text-muted">{description}</p>
      <div className="mt-8 rounded-xl border border-line bg-panel p-5">
        <h2 className="text-sm font-medium tracking-wide text-accent uppercase">
          Próximos passos deste módulo
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink">
          {nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
