export function NextSteps({ title, steps, children }: { title: string; steps: string[]; children?: React.ReactNode }) {
  return (
    <aside className="flex flex-col items-start gap-5 lg:pt-2">
      <h2 className="text-heading font-semibold">{title}</h2>
      <ol className="flex list-decimal flex-col gap-2 ps-5 text-ink-2 marker:font-semibold marker:text-ink">
        {steps.map((step) => (
          <li key={step} className="ps-1 text-pretty">
            {step}
          </li>
        ))}
      </ol>
      {children}
    </aside>
  );
}
