// Flavour families: products named "Base – Flavour" share one card with flavour chips.
// "Stuffed Donuts – X" joins the "Donuts" family as the stuffed fill of flavour X.
type Named = { id: string; ar: string; en: string };
export type Variant = { id: string; stuffed: boolean; en: string; ar: string };
export type Family = { id: string; variants: Variant[]; hasFill: boolean };

export function buildFamilies(products: Named[]): Family[] {
  const groups: Record<string, Variant[]> = {};
  for (const p of products) {
    const [base, flavour] = p.en.split(' – ');
    if (!flavour) continue;
    const stuffed = base === 'Stuffed Donuts';
    (groups[stuffed ? 'Donuts' : base] ??= []).push({ id: p.id, stuffed, en: flavour, ar: p.ar.split(' – ')[1] || flavour });
  }
  return Object.values(groups)
    .filter((vs) => vs.length > 1)
    .map((vs) => ({ id: vs[0].id, variants: vs, hasFill: vs.some((v) => v.stuffed) && vs.some((v) => !v.stuffed) }));
}

/** One entry per family (its first listed member), other products unchanged. */
export function stackFamilies<T extends { id: string }>(list: T[], familyOf: Record<string, Family>): T[] {
  const seen = new Set<string>();
  return list.filter((p) => {
    const f = familyOf[p.id];
    if (!f) return true;
    if (seen.has(f.id)) return false;
    seen.add(f.id);
    return true;
  });
}

/** The variant to switch to when a flavour or fill is picked; keeps the other choice when it exists. */
export function pickVariant(f: Family, current: Variant, want: { en?: string; stuffed?: boolean }): Variant | undefined {
  const en = want.en ?? current.en;
  const stuffed = want.stuffed ?? current.stuffed;
  return f.variants.find((v) => v.en === en && v.stuffed === stuffed) ?? (want.en ? f.variants.find((v) => v.en === en) : undefined);
}

/** Distinct flavours in listing order. */
export const flavours = (f: Family) => [...new Map(f.variants.map((v) => [v.en, v])).values()];
