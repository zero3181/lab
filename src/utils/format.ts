export function formatWon(amount: number): string {
  return `${Math.round(amount).toLocaleString('ko-KR')}원`;
}

export function formatManwon(amount: number): string {
  const manwon = amount / 10000;
  const rounded = Math.round(manwon * 10) / 10;
  return `${rounded.toLocaleString('ko-KR')}만원`;
}
