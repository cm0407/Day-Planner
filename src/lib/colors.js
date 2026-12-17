// Which color each kind of block gets on the timeline.

export const CATEGORY_COLORS = {
  personal: '#94a3b8',
  work: '#f59e0b',
  meal: '#fda4af',
  exercise: '#f97316',
  rest: '#818cf8',
}

export function blockColor(block, goalColors = {}) {
  if (block.kind === 'class') return block.color
  if (block.kind === 'study') return goalColors[block.goalId] ?? '#2dd4bf'
  return CATEGORY_COLORS[block.category] ?? '#94a3b8'
}
