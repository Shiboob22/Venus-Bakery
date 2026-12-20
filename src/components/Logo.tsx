import fs from 'node:fs';
import path from 'node:path';
import styles from './Logo.module.css';

const cache = new Map<string, string>();

// Brand SVGs set their wordmarks in live text (Fraunces, Aref Ruqaa, Readex Pro), which only
// picks up the page's fonts when the SVG is inline. Read once at build time, metadata stripped.
function inlineSvg(name: string): string {
  let svg = cache.get(name);
  if (!svg) {
    svg = fs
      .readFileSync(path.join(process.cwd(), 'public/brand', `${name}.svg`), 'utf8')
      .replace(/<\?xml[^>]*\?>/, '')
      .replace(/<metadata>[\s\S]*?<\/metadata>/g, '')
      .replace(/<title>[\s\S]*?<\/title>/, '')
      .replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
    cache.set(name, svg);
  }
  return svg;
}

type Props = { name: string; width?: number; height?: number; label?: string; className?: string };

export function Logo({ name, width, height, label, className }: Props) {
  return (
    <span
      className={`${styles.logo} ${className ?? ''}`}
      style={width ? { width, height } : undefined}
      {...(label ? { role: 'img', 'aria-label': label } : {})}
      dangerouslySetInnerHTML={{ __html: inlineSvg(name) }}
    />
  );
}
