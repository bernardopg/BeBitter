/**
 * Buscadores cortam a meta description por volta de 160 caracteres. O excerpt
 * dos posts passa disso com frequência, então o corte acontece aqui, em limite
 * de palavra, em vez de no meio de uma palavra no resultado de busca.
 */
export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s,;:.—–-]+$/, "")}…`;
}
