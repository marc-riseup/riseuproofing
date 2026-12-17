import Link from 'next/link';

// Only support named local routes and the two form anchors used in editorial copy.
export function RouteLinks({ text }: { text: string }) {
  const links = /\[([^\]\n]+)\]\((\/(?:services|guides|projects|about|service-area)\/[a-z0-9-]+|\/roof-financing-san-diego|#inspect|#estimate)\)/g;
  let start = 0;
  const parts = [];
  for (const match of text.matchAll(links)) {
    const [raw, label, href] = match;
    parts.push(text.slice(start, match.index));
    parts.push(
      <Link key={match.index} href={href}
        data-estimate-cta={href.startsWith('#') ? 'inspection_choice' : undefined}
        className="text-brand-blue hover:underline font-medium">{label}</Link>
    );
    start = match.index + raw.length;
  }
  parts.push(text.slice(start));
  return <>{parts}</>;
}
