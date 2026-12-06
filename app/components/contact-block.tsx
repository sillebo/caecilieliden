import Link from "next/link";

// Bottom-left counterpart to BioBlock: the social links set as the same
// justified word grid, so both ends of every line stay flush with the column
// edges.
const SOCIALS: Record<string, string> = {
  email: "mailto:caeciliebode@gmail.com",
  linkedin:
    "https://www.linkedin.com/in/c%C3%A6cilie-lid%C3%A9n-bode-8745a025a/",
  twitter: "https://x.com/caecilieliden",
  instagram: "https://www.instagram.com/caecilieliden/",
  pinterest: "https://pin.it/7Jg9C1reP",
};

const LINK_LINES: string[][] = [
  ["email", "linkedin", "twitter"],
  ["instagram", "pinterest"],
];

function Line({ children }: { children: React.ReactNode }) {
  return <div className="flex justify-between gap-3.5">{children}</div>;
}

const COLUMN =
  "flex w-full flex-col gap-3 font-plex text-[20px] italic leading-[22px] font-light text-black";

export function SocialLinks() {
  return (
    <div className={COLUMN}>
      <div className="flex flex-col">
        {LINK_LINES.map((line, lineIndex) => (
          <Line key={lineIndex}>
            {line.map((name) => (
              <Link
                key={name}
                href={SOCIALS[name]}
                {...(SOCIALS[name].startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="text-[#ED2E85] transition-colors duration-200 ease-out hover:text-black"
              >
                {name}
              </Link>
            ))}
          </Line>
        ))}
      </div>
    </div>
  );
}

export default function ContactBlock() {
  return (
    <SocialLinks />
  );
}
