export const ACCOUNT_COLORS = [
  '#4C6FFF',
  '#22B8A0',
  '#FF8A3D',
  '#FF5D8F',
  '#8A63F2',
  '#2FB170',
  '#FFB020',
  '#3AB0FF',
];

export function nextColor(existingCount: number): string {
  return ACCOUNT_COLORS[existingCount % ACCOUNT_COLORS.length];
}
