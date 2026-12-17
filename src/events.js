// Adapted from VickScarlet/remake at 3308092, packages/core/src/{event,game}.ts.
// Copyright (c) 2021-2026 神戸小鳥 and 神户小德. MIT, see assets/LICENSE-remake.txt.
// Plain-data events and injected effects replace the original global registries.
export function checkEvent(event, state) {
  const { include, exclude, NoRandom } = event
  if (NoRandom) return false
  if (exclude && exclude(state)) return false
  if (include) return include(state)
  return true
}

export function weighted(list, random) {
  if (!list.length) throw new Error('没有可触发的事件')
  const total = list.reduce((sum, item) => sum + (item.weight ?? 1), 0)
  let n = random() * total
  for (const item of list) {
    n -= item.weight ?? 1
    if (n < 0) return item
  }
  return list[list.length - 1]
}

// The first non-empty priority level wins, then roll by weight inside it.
export function pickEvent(levels, state, random) {
  for (const level of levels) {
    const candidates = level.filter(event => checkEvent(event, state))
    if (candidates.length) return weighted(candidates, random)
  }
  throw new Error('该年龄缺少保底事件')
}

// Each branch sees the updated properties. Follow only the first match.
export function triggerEvent(event, state, apply) {
  const triggers = []
  for (let current = event; current; ) {
    if (triggers.includes(current)) throw new Error('事件循环')
    triggers.push(current)
    apply(state, current.effect || {})
    current = current.branch?.find(b => b.condition(state))?.event
  }
  return triggers
}
