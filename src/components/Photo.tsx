import Image from 'next/image';

type Props = { src?: string; label: string; sizes?: string; priority?: boolean; className?: string };

/** A photo that fills its (positioned) frame. Shots not taken yet render as a neutral sand block. */
export function Photo({ src, label, sizes = '50vw', priority, className }: Props) {
  if (!src) {
    return <span role="img" aria-label={label} className={className} style={{ position: 'absolute', inset: 0, background: 'var(--sand)' }} />;
  }
  return <Image src={src} alt={label} fill sizes={sizes} priority={priority} className={className} style={{ objectFit: 'cover' }} />;
}
