import { ITEMS, ORIGINS, ROUTES, TRAITS, SKILLS, CATEGORIES, STAT_NAMES } from './data.js'
import { STORIES, ENDINGS, MIRROR_TALES, PERILS, FATES } from './stories.js'
import { VERSION } from './engine.js'

// Imported JSON is data only. All strings are escaped by the renderer as well.
const saveKey='mirror.yinian.v1'
const prefKey=saveKey+'.prefs'
const plain = obj => !!obj && typeof obj==='object' && !Array.isArray(obj) && Object.getPrototypeOf(obj)===Object.prototype
const num = (n,high=1e9) => Number.isSafeInteger(n) && n>=0 && n<=high
const str = (s,max=512) => typeof s==='string' && s.length<=max
const member = (set,k) => str(k,40) && Object.hasOwn(set,k)
const listed = (set,list) => Array.isArray(list)&&list.length<=100&&list.every(k=>member(set,k))
const maybe = (set,k) => k===null || member(set,k)
const validFx = fx => plain(fx) && Object.entries(fx).every(([k,v])=>member(STAT_NAMES,k)&&Number.isSafeInteger(v)&&num(Math.abs(v)))
function validHero(h) {
  return plain(h) && str(h.name,16) && /^[\p{L}\p{M}\p{N}·]{1,8}$/u.test(h.name)
    && member(ORIGINS,h.origin) && num(h.age,200000) && h.age>=16
    && ['xp','stones','merit','longevity'].every(k=>num(h[k]))
    && plain(h.bag) && Object.entries(h.bag).every(([k,v])=>member(ITEMS,k)&&num(v,ITEMS[k].unique?1:100000))
    && plain(h.skills) && Object.keys(h.skills).length===Object.keys(SKILLS).length
    && Object.keys(SKILLS).every(k=>num(h.skills[k],SKILLS[k].unique?1:1e9))
    && Array.isArray(h.flags) && h.flags.every(k=>['bell','river','boat','doctor'].includes(k))
}
function validLog(log) {
  return Array.isArray(log) && log.every(e=>plain(e)&&num(e.age)&&str(e.text)
    && ['title','kind','detail','note','label','up','action'].every(k=>e[k]===undefined||str(e[k]))
    && (e.fx===undefined||validFx(e.fx)) && (e.from===undefined||num(e.from)) && (e.run===undefined||num(e.run)))
}
function validSim(b,g) {
  if(b===null) return true
  return plain(b) && validHero(b.hero) && member(ROUTES,b.route) && member(TRAITS,b.trait) && b.hero.trait===b.trait
    && b.startAge===g.hero.age && num(b.elapsed,160) && b.hero.age===b.startAge+b.elapsed
    && (b.manual===undefined||typeof b.manual==='boolean')
    && (!b.special||MIRROR_TALES.some(s=>s.id===b.special))
    && validLog(b.log) && b.log.length>0 && maybe(STORIES,b.pending) && listed(STORIES,b.discovered)
    && num(b.rand,4294967295) && num(b.choices) && num(b.perilAt) && num(b.nextStory)
    && listed(STORIES,b.recent) && num(b.threat) && num(b.basePower) && num(b.intervalAge)
    && validFx(b.interval) && Number.isInteger(b.lastPeril) && b.lastPeril>=-1 && b.lastPeril<PERILS.length
    && ((!!b.pending && b.death===null)||(!b.pending&&plain(b.death)&&str(b.death.title)&&str(b.death.reason)&&b.death.age===b.hero.age))
}
function validRun(r) {
  return plain(r) && num(r.id) && num(r.age) && num(r.end) && str(r.cause) && member(ROUTES,r.route)
    && member(TRAITS,r.trait) && member(CATEGORIES,r.category) && validFx(r.fx)
    && validLog(r.log) && listed(STORIES,r.discovered) && str(r.realm)
}
export function parseSave(raw) {
  if(!str(raw,6*1024*1024)) throw new Error('存档过大或为空')
  let g
  try {
    g=JSON.parse(raw,(k,v)=>{
      if(['__proto__','constructor','prototype'].includes(k)) throw new Error()
      return v
    })
  } catch {throw new Error('无法读取存档，请选择游戏导出的 JSON 文件')}
  // Early v1 saves predate the optional well and its hidden sword art.
  if(g?.version===VERSION)for(const h of [g.hero,g.sim?.hero]){
    if(plain(h?.skills)&&!Object.hasOwn(h.skills,'echo'))h.skills.echo=0
  }
  if (!(plain(g) && g.version===VERSION && validHero(g.hero) && !g.hero.trait
      && num(g.rand,4294967295) && num(g.seed,4294967295) && num(g.count) && num(g.uses)
      && g.uses+g.count===g.hero.age-15 && maybe(STORIES,g.pending) && listed(STORIES,g.recent)
      && !MIRROR_TALES.some(s=>s.id===g.pending) && !FATES.some(s=>s.id===g.pending&&s.age!==g.hero.age)
      && validLog(g.log) && g.log.length && listed(STORIES,g.clues)
      && Array.isArray(g.runs) && g.runs.every(validRun) && g.runs.length+(g.sim?1:0)===g.count
      && validSim(g.sim,g) && maybe(ENDINGS,g.ending) && maybe(ENDINGS,g.victory)
      && (g.endedAt===null||str(g.endedAt)) && !(g.sim&&g.ending)
      && Number.isInteger(g.lastLine) && g.lastLine>=-1 && g.lastLine<=5)) {
    throw new Error('存档版本不匹配或数据不完整')
  }
  return g
}
export const defaultPrefs={sound:false, motion:true, large:false}
export function readPrefs() {
  try{
    const obj=JSON.parse(localStorage.getItem(prefKey))
    return Object.fromEntries(Object.entries(defaultPrefs).map(([k,v])=>[k,typeof obj?.[k]==='boolean'?obj[k]:v]))
  }catch{return {...defaultPrefs}}
}
export function writePrefs(prefs) {
  try { localStorage.setItem(prefKey,JSON.stringify(prefs)) } catch { /* Memory only. */ }
}
export function readSave() {
  try {
    const s=localStorage.getItem(saveKey)
    return s ? parseSave(s) : null
  } catch {
    try { return parseSave(localStorage.getItem(saveKey+'.backup')) } catch { return null }
  }
}
export function save(g) {
  try {
    const previous=localStorage.getItem(saveKey)
    try {if(previous) localStorage.setItem(saveKey+'.backup',previous)} catch {localStorage.removeItem(saveKey+'.backup')}
    try {localStorage.setItem(saveKey,JSON.stringify(g))} catch {
      localStorage.removeItem(saveKey+'.backup')
      localStorage.setItem(saveKey,JSON.stringify(g))
    }
    return true
  } catch {return false}
}
