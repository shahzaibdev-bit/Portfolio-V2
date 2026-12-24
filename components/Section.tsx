/** Shared section furniture. */
export const Gap = () => <div aria-hidden className="row gap-row hatch"><div className="wrap !bg-bg" /></div>;
export function Heading({ label, children, id, left, aside }: { label: string; children: React.ReactNode; id?: string; left?: boolean; aside?: React.ReactNode }) {
  return (
    <div className="row"><div className={`wrap px-5 py-14 md:px-9 md:py-[4.5rem] ${left ? "flex flex-wrap items-end justify-between gap-6" : "text-center"}`}>
      <div data-rise="head"><p className="label">{label}</p><h2 id={id} className="h2 mt-3">{children}</h2></div>{aside}
    </div></div>
  );
}
