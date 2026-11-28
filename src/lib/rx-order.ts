//JJQR - AI (2026-11-29) - why: owner: "the printing on prescriptions should follow what I put first... they get shuffled". The server stamps each medicine one millisecond after the one before it; this puts a list back in that order wherever it is read. The sort is stable: items without a time, or saved with equal times (old rows), keep the order the server gave them.
export function inEnteredOrder<T extends { created_at?: string | null }>(items: readonly T[] | null | undefined): T[] {
  const list = [...(items ?? [])];
  const ms = (i: T) => {
    const t = i.created_at ? Date.parse(i.created_at) : NaN;
    return Number.isNaN(t) ? null : t;
  };
  if (list.some((i) => ms(i) === null)) return list; // cannot trust a partly dated list: keep the server's order
  return list
    .map((item, idx) => ({ item, idx, t: ms(item) as number }))
    .sort((a, b) => a.t - b.t || a.idx - b.idx)
    .map((x) => x.item);
}
//JJQR - END
