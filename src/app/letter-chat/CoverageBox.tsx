import { coverageRows, LIBRARY_ONLY_LINE, stateName } from "@/lib/imf-chat/coverage";

// "What this covers" box on /letter-chat (Control ruling IFDO unit 1, 12-17). Server component: every
// count and state name comes from the law-card data, nothing is typed here.
export function CoverageBox() {
  const rows = coverageRows();
  return (
    <section className="mb-6 rounded border px-3 py-3 text-sm" aria-labelledby="coverage-title" data-testid="letter-chat-coverage">
      <h2 id="coverage-title" className="font-semibold">What this covers</h2>
      <ul className="mt-2 list-disc space-y-3 pl-5">
        {rows.map((r) => (
          <li key={r.key}>
            <p>
              <strong>{r.label}</strong>: {r.codes.length} jurisdictions. {r.what}
            </p>
            <p className="mt-1" data-testid={`coverage-states-${r.key}`}>
              {r.codes.map((c) => stateName(c)).join(", ")}
            </p>
          </li>
        ))}
        <li>
          <p>{LIBRARY_ONLY_LINE}</p>
        </li>
      </ul>
    </section>
  );
}
