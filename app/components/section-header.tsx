// The small label over each front-page section. Same type as the old filter
// pills (mono, 14px, regular), but plain text rather than a button, set right
// on top of what it names, with a thin rule under it the width of the section.
export default function SectionHeader({
  id,
  children,
}: {
  id: string;
  children: string;
}) {
  return (
    <h2
      id={id}
      className="mb-5 border-b border-black pb-2 font-mono text-[14px] leading-none font-normal text-black"
    >
      {children}
    </h2>
  );
}
