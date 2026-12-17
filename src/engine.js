import { REALMS, SKILLS, ITEMS, ORIGINS, ROUTES, TRAITS, CATEGORIES, ACTIONS, STAT_NAMES, tier, realm, life, power, practice, business, pillPower } from './data.js'
import { pickEvent, triggerEvent } from './events.js'
import { STORIES, CROSSROADS, ANECDOTES, QUIET, PERILS, ENDINGS, dateStory, questFor } from './stories.js'

export const VERSION=1
const deepCopy = value => structuredClone(value)
const isKey = (obj,key) => typeof key==='string' && Object.hasOwn(obj,key)
const assertRule = (condition, message) => { if(!condition) throw new Error(message) }
const keys = Object.keys
const pick = (array,r) => array[Math.floor(r()*array.length)]
const int = (r,low,high) => low + Math.floor(r()*(high-low+1))
const emptySkills = () => Object.fromEntries(keys(SKILLS).map(k=>[k,0]))
const nameOk = n => typeof n==='string' && /^[\p{L}\p{M}\p{N}·]{1,8}$/u.test(n)
const mixSeed = (seed,n) => (Math.imul((seed^0x7ac0f37d) >>> 0, 2654435761) + Math.imul(n, 1597334677)) >>> 0

// A mirror has its own stream. Changing playback speed, opening a panel or
// returning from a simulation cannot re-roll the ordinary years.
function randomOf(owner) {
  return () => {
    let n = owner.rand = (owner.rand + 0x6d2b79f5)>>>0
    n = Math.imul(n ^ (n>>>15), n | 1)
    n ^= n + Math.imul(n ^ (n>>>7), n | 61)
    return ((n ^ (n>>>14))>>>0)/4294967296
  }
}
const put = (owner,entry) => owner.log.push({age:owner.hero.age,...entry})
const values = (h) => ({xp:h.xp,stones:h.stones,merit:h.merit,longevity:h.longevity,...h.skills,...h.bag})
export const diffs = (after,before) => Object.fromEntries(keys(STAT_NAMES).map(k=>[k,(after[k]||0)-(before[k]||0)]).filter(([,v])=>v))
const sumOf = (a,b) => {const c={...a};for(const [k,v] of Object.entries(b)) c[k]=(c[k]||0)+v;return c}
export const changes = (h,old) => diffs(values(h),values(old))
export const valueText = (k,v) => STAT_NAMES[k] + ' ' + (v>0?'+':'') + v + (k==='longevity'?'年':'')
export const effectOf = (o,h) => typeof o.effect==='function' ? o.effect(h) : o.effect || {}
export function applyEffects(h,fx) {
  for (const [k,n] of Object.entries(fx)) {
    assertRule(isKey(STAT_NAMES,k) && Number.isSafeInteger(n),'未知属性')
    const target = isKey(SKILLS,k) ? h.skills : isKey(ITEMS,k) ? h.bag : h
    const count=(target[k]||0)+n
    assertRule(count>=0,'所需物品或灵石不足')
    target[k]=(ITEMS[k]?.unique||SKILLS[k]?.unique) ? Math.min(1,count) : count
    if (target===h.bag && !target[k]) delete target[k]
  }
}
function writeChange(owner,before,entry) {
  const fx = diffs(values(owner.hero), before)
  if (tier(owner.hero)>tier(before)) entry.up=realm(owner.hero).name
  put(owner,{...entry,fx})
}

export function newGame({name='沈青川',origin='brook',seed=crypto.getRandomValues(new Uint32Array(1))[0]}={}) {
  assertRule(nameOk(name),'名字可用一至八个汉字、字母、数字或间隔号')
  assertRule(isKey(ORIGINS,origin),'请选择出身')
  const hero={age:16, name, origin, xp:0, stones:30, merit:0, longevity:0, skills:emptySkills(), bag:{}, flags:[]}
  applyEffects(hero,ORIGINS[origin].effect)
  return {
    version:VERSION, seed:seed>>>0, rand:mixSeed(seed,0), hero, uses:1, count:0,
    log:[
      {age:0, text:ORIGINS[origin].intro, detail:'西坡的旧钟却无风自鸣。'},
      {age:8, text:'你在溪边捡到一面古铜镜。镜里没有你的脸，只有一条倒流的河。', detail:'河面浮着一盏小灯，怎么也吹不灭。'},
      {age:16, title:'天机初现', text:'生辰夜，镜里映出白发苍苍的你。他说：“借我一念光阴，还你一生所得。”', detail:'话音刚落，镜里的桃花已开谢了十回。', note:'每过一年，模拟机会 +1，可累积。'}
    ],
    pending:null, recent:[], lastTale:'', lastLine:-1, clues:[], runs:[], sim:null, ending:null, victory:null, endedAt:null,
  }
}

export function offers(g) {
  const choices=keys(TRAITS), r=randomOf({rand:mixSeed(g.seed,g.count+17)})
  return Object.fromEntries(keys(ROUTES).map(k=>[k,choices.splice(int(r,0,choices.length-1),1)[0]]))
}

export function lockedReason(option, h, g, story) {
  if(option.oracle && !g.clues.includes(story.id)) return '需先在模拟中见证此事'
  if(option.need && !option.need.test(h)) return option.need.label
  return ''
}

function doEnd(g, ending, text) {
  assertRule(isKey(ENDINGS,ending),'结局不存在')
  g.ending = ending
  g.endedAt = text
  put(g,{title:ENDINGS[ending].name,text,kind:'end'})
}
function survive(owner,reason,avoidable=true) {
  if(avoidable && owner.extraLife) {
    owner.extraLife=false
    put(owner,{title:'双星照命',text:reason+' 命星交错，你在劫数降临前一刻醒来，逃出生天。'})
    return true
  }
  if(avoidable && owner.hero.bag.ward) {
    applyEffects(owner.hero,{ward:-1})
    put(owner,{title:'替身挡劫',text:reason+' 替身符在最后一刻化作灰烬，替你受下了此劫。',fx:{ward:-1}})
    return true
  }
  return false
}
function die(g,owner,title,reason,unavoidable=false,ending='fallen') {
  if (survive(owner,reason,!unavoidable)) return false
  owner.pending=null
  if (owner===g) doEnd(g,ending,reason)
  else {
    owner.death={title,reason,age:owner.hero.age}
    put(owner,{title,text:reason,kind:'death'})
  }
  return true
}

function sideStory(owner,r) {
  const current = CROSSROADS.filter(s=>!owner.recent.includes(s.id))
  const chosen = pick(current.length?current:CROSSROADS,r)
  owner.recent=[...owner.recent,chosen.id].slice(-8)
  return chosen
}
function anecdote(owner,r) {
  const {hero}=owner
  const event=pickEvent([ANECDOTES.filter(a=>a.id!==owner.lastTale),ANECDOTES],hero,r)
  owner.lastTale=event.id
  const triggered=triggerEvent(event,hero,applyEffects)
  return triggered.map(t=>t.text).join('')
}
function quietLine(owner,action,r) {
  const lines=QUIET[action]
  const index=(owner.lastLine+int(r,1,lines.length-1)+lines.length)%lines.length
  owner.lastLine=index
  return lines[index]
}
function addFlag(h, key) {
  if(key && !h.flags.includes(key)) h.flags.push(key)
}

function decide(g,owner,index,automatic=false) {
  const story = STORIES[owner.pending]
  assertRule(story && Number.isInteger(index) && story.options[index],'当前没有这个选择')
  const o=story.options[index], h=owner.hero, simulation=owner!==g
  const reason=lockedReason(o,h,g,story)
  assertRule(!reason,reason)
  owner.pending = null
  if (simulation) {
    owner.choices++
    if (story.clue && !g.clues.includes(story.id) && !owner.discovered.includes(story.id)) owner.discovered.push(story.id)
  }
  if ((o.danger && power(h)<o.danger) || o.fatal) {
    die(g,owner,story.title,o.death,!!o.fatal,o.ending)
    return
  }
  const before = values(h)
  applyEffects(h,effectOf(o,h))
  addFlag(h,o.flag)
  writeChange(owner,before,{title:story.title, label:o.label, text:o.result, kind:'choice', automatic})
  if(o.ending) {
    if(simulation) owner.victory=o.ending
    else {
      g.victory=o.ending
      doEnd(g,o.ending,ENDINGS[o.ending].text)
    }
  }
}
function autoOption(g,b,story) {
  const h=b.hero, r=randomOf(b)
  const valid=story.options.map((o,i)=>({o,i})).filter(({o})=>!lockedReason(o,h,g,story))
  const safe=valid.filter(({o})=>!o.fatal && (!o.danger||power(h)>=o.danger))
  if(!safe.length) return valid[0].i
  const score=({o})=>{
    if(o.prefer) return 1e6
    const f=effectOf(o,h)
    const skillScore=keys(SKILLS).reduce((v,k)=>v+(f[k]||0),0)
    const loot=keys(ITEMS).reduce((v,k)=>v+(f[k]||0)*(ITEMS[k].price||0),0)
    const ordinary=(f.merit||0)*6+(o.flag?8:0)+(o.oracle?5:0)
    if(b.route==='dao') return (f.xp||0)+skillScore*7+ordinary
    if(b.route==='trade') return (f.stones||0)+loot+ordinary
    return skillScore*40 + (f.sword||0)*10 + ordinary + (f.xp||0)*0.1
  }
  return safe.map(item=>({i:item.i,v:score(item)+r()*8})).sort((a,c)=>c.v-a.v)[0].i
}
function advance(g,action) {
  assertRule(!g.pending,'请先处理眼前的抉择')
  assertRule(isKey(ACTIONS,action),'请选择本年行止')
  const h=g.hero, before=values(h), r=randomOf(g)
  h.age++
  g.uses++
  const line=quietLine(g,action,r), fate=dateStory(h.age)
  if (action==='train') applyEffects(h,{xp:practice(h)})
  if (action==='trade') applyEffects(h,{stones:business(h)})
  if (action==='roam') applyEffects(h,{xp:int(r,5,12),stones:int(r,5,12)})
  const side = !fate && (h.age%4===3 || (action==='roam' && r()<0.52))
  const extra= !fate && !side && (action==='roam'||r()<0.33) ? anecdote(g,r) : ''
  writeChange(g,before,{text:line+extra,action,year:true})
  if (h.age>=life(h)) {
    die(g,g,'寿终正寝','你在江边的旧椅上睡去。晚风吹过来，带着十六岁那年的桃花香。',true,'old')
    return
  }
  g.pending = fate?.id || (side ? sideStory(g,r).id : null)
}

function addTreasure(h,r) {
  const pool = ['pill','pill','page','map','herb','ward']
  if (r()<0.15) pool.push(...['seal','jade','blade'].filter(k=>!h.bag[k]))
  applyEffects(h,{[pick(pool,r)]:1})
}
function start(g,route) {
  assertRule(isKey(ROUTES,route),'请选择模拟方向')
  assertRule(g.uses>0,'请先度过一年，积攒模拟机会')
  const trait=offers(g)[route]
  g.uses--
  g.count++
  const h=deepCopy(g.hero)
  h.trait=trait
  const b=g.sim={
    hero:h, rand:mixSeed(g.seed,g.count), route, trait, startAge:h.age, elapsed:0,
    choices:0, manual:false, pending:g.pending, discovered:[], log:[], recent:[...g.recent], lastTale:'',
    extraLife:trait==='twin', death:null, victory:null, threat:0, perilAt:0, lastPeril:-1,
    basePower:power(g.hero), interval:{}, intervalAge:h.age
  }
  const r=randomOf(b), before=values(h)
  b.perilAt=int(r,7,12)
  const special=questFor(g.hero)
  b.special=special?.route===route ? special.id : null
  if(b.special && !g.pending){
    b.pending=b.special
    b.special=null
  }
  b.nextStory=b.special?1:b.pending?int(r,3,5):1
  const path=ROUTES[route]
  applyEffects(h,{[path.skill]:1, pill:1, xp:route==='dao'?24:12, stones:route==='trade'?55:18})
  if(trait==='ember') applyEffects(h,{alchemy:3,pill:1})
  if(trait==='moon') applyEffects(h,{sword:3,page:1})
  if(trait==='paper') applyEffects(h,{array:3,map:1})
  if(trait==='gather'||route==='trade') addTreasure(h,r)
  if(!g.pending) writeChange(b,before,{title:path.name,text:path.start})
  else writeChange(b,before,{title:path.name,text:'镜光停在你做出选择之前。另一种人生的记忆涌入脑海，眼前的局面已有微妙的不同。'})
}
const MONTAGE = {
  dao:['你静守山门，听见一粒种子在冰下萌发。','石室中没有历书，你只凭檐下新添的燕窝记年。','你参悟前人留下的碑文，将一身灵气反复锤炼。','松针铺满古道，你在林间打坐，不觉又换了年岁。','你把修行心得刻在石壁，后来人也在旁边刻下几行小字。'],
  sword:['你与游侠同行，在一座座小城的校场上切磋。','你越过沙海，学会如何听风辨认剑锋的去向。','你在孤峰练剑，惊飞的白鹤渐渐习惯了你的剑声。','你一路替人解困，每救一人，剑便轻上一分。','东海的剑客只教你一招，你把它练过了好几个寒暑。'],
  trade:['你把商路向西延伸，每座驿站都有了熟面孔。','你坐船南下，把北地的奇石换作上好的药材。','你盘下几间旧铺，账册上的朱字渐渐少了。','你遣商队出海，每到季末就去码头等帆影。','山中开了新集，你把灵茶和药香卖到三座仙城。']
}
function flush(b, until, text) {
  const prior=b.intervalAge
  if (until<=prior) return
  const lines=MONTAGE[b.route]
  b.montage=(b.montage??0)+1
  put(b,{age:until,from:prior+1,text:text||lines[(b.montage-1)%lines.length],fx:b.interval,kind:'years'})
  b.interval={}
  b.intervalAge=until
}
function simulatedYear(g,b,r) {
  const h=b.hero, start=values(h), y=++b.elapsed
  h.age++
  const base=practice(h), businessGain=business(h)
  let xp = b.route==='dao' ? base : Math.round(base*(b.route==='trade'?0.39:0.60))
  let money = b.route==='trade' ? businessGain : b.route==='sword'?6:3
  if(b.trait==='spring') xp+=5
  if(b.trait==='lucky') money+=7
  applyEffects(h,{xp:xp+int(r,0,4),stones:money+int(r,0,4)})
  if(y%(b.route==='sword'?4:9)===0) {
    const k=b.route==='sword'? pick(['sword','sword','array','alchemy','trade'],r) : ROUTES[b.route].skill
    applyEffects(h,{[k]:b.trait==='pupil'?2:1})
  }
  if(y%(b.route==='trade'?5:11)===0 || (b.trait==='gather' && y%6===0)) addTreasure(h,r)
  b.interval=sumOf(b.interval,diffs(values(h),start))
  const rise=tier(h)>tier(start)
  const story=dateStory(h.age)
  const side=!story && y>=b.nextStory
  if(rise || story || side || y>=b.perilAt || h.age>=life(h) || y>=160) flush(b,h.age)
  if(rise) put(b,{title:'突破 · '+realm(h).name,text:'经脉间最后一道阻滞消散，你踏入'+realm(h).name+'境，寿元增至 '+life(h)+' 岁。',kind:'up'})
  if(h.age>=life(h)) { die(g,b,'寿终正寝','江上最后一班船缓缓靠岸。你在熟悉的水声里闭上双眼，安然辞世。',true); return }
  if(y>=160) { die(g,b,'化道归墟','天门开时，你将一身修为还给山河。此身消散，千万星辰映入古镜。',true); return }
  if(story || side) {
    b.pending = story?.id || b.special || sideStory(b,r).id
    if(!story)b.special=null
    b.nextStory=y+(b.special ? 1 : b.choices>=3 ? int(r,8,12) : int(r,4,7))
    return
  }
  if(y>=b.perilAt) {
    const perilId=(b.lastPeril+int(r,1,PERILS.length-1))%PERILS.length
    b.lastPeril=perilId
    const danger=PERILS[perilId], trial=b.threat++
    const required=17+trial*18+Math.floor(b.basePower*0.55)+int(r,-3,3)
    const might=power(h)
    b.perilAt=y+int(r,6,11)
    const comparison='（战力 '+might+' / '+required+'）'
    if(might < required) {
      die(g,b,danger.title,danger.death+comparison)
    } else {
      const before=values(h)
      applyEffects(h,danger.gift)
      writeChange(b,before,{title:danger.title,text:danger.win+comparison})
    }
    return
  }
  if((h.age-b.intervalAge)>=int(r,4,7)) {
    const old=values(h)
    const text=anecdote(b,r)
    b.interval=sumOf(b.interval,diffs(values(h),old))
    flush(b,h.age,text)
    if(tier(h)>tier(old)) b.log.at(-1).up=realm(h).name
  }
}
function run(g,quick=false) {
  const b=g.sim,r=randomOf(b)
  while(!b.death) {
    if(b.pending) {
      if(!quick && (b.manual || b.choices<3)) break
      decide(g,b,autoOption(g,b,STORIES[b.pending]),true)
    } else simulatedYear(g,b,r)
  }
}

// Only *net new* gains travel back. A duplicate of the starting inventory
// is not loot, and simulated expenses/deaths must not touch the original.
export function rewards(g) {
  const b=g.sim
  assertRule(b?.death,'镜中一生尚未结束')
  const delta=changes(b.hero,g.hero)
  const out={goods:{},skill:{},realm:{}}
  for(const [k,v] of Object.entries(delta)) {
    if(v<=0) continue
    if(k==='xp') out.realm[k]=v
    if(isKey(SKILLS,k)) out.skill[k]=v
    if(k==='stones' || isKey(ITEMS,k)) out.goods[k]=v
  }
  return out
}
function inherit(g,category) {
  assertRule(isKey(CATEGORIES,category),'请选择一项继承')
  const b=g.sim,fx=rewards(g)[category]
  assertRule(keys(fx).length,'该项暂无新增收获')
  const old=values(g.hero)
  applyEffects(g.hero,fx)
  for(const key of b.discovered) if(!g.clues.includes(key)) g.clues.push(key)
  const entry={id:g.count,age:b.startAge,end:b.death.age,cause:b.death.title,route:b.route,trait:b.trait,category,fx,log:b.log,discovered:b.discovered,realm:realm(b.hero).name}
  g.runs.unshift(entry)
  // The latest 40 lives retain every sentence. Older summaries still show cause and legacy.
  if(g.runs.length>40) g.runs[40].log=[]
  writeChange(g,old,{title:'继承'+CATEGORIES[category].name,kind:'return',run:g.count,
    text:'镜中'+b.death.age+'岁，'+b.death.title+'。睁眼时，你仍是'+b.startAge+'岁。'+(b.discovered.length?'你记住了'+b.discovered.length+'条天机。':'')})
  g.sim=null
}
function purchase(g,k) {
  assertRule(isKey(ITEMS,k),'物品不存在')
  const item=ITEMS[k], h=g.hero
  assertRule(!item.rare,'此物只在镜中出现')
  assertRule(!item.unique||!h.bag[k],'已有此物')
  assertRule(h.stones>=item.price,'灵石不足')
  applyEffects(h,{stones:-item.price,[k]:1})
}
export function useEffect(h,k) {
  return ({pill:{xp:pillPower(h)},page:{sword:1},map:{array:1},herb:{longevity:5}})[k]
}
function useItem(g,k,all=false) {
  assertRule(isKey(ITEMS,k)&&ITEMS[k].use&&g.hero.bag[k],'不可使用此物')
  const before=values(g.hero)
  const count=all?g.hero.bag[k]:1
  for(let i=0;i<count;i++) applyEffects(g.hero,{[k]:-1,...useEffect(g.hero,k)})
  if (tier(g.hero)>tier(before)) writeChange(g,before,{title:'丹成破境',text:'灵气流转，自此步入'+realm(g.hero).name+'境。'})
}
export function canAscend(g) {
  return !!g.victory && tier(g.hero)===REALMS.length-1 && !g.pending && !g.sim && !g.ending
}

// Pure transition. A failed validation never partially spends a charge or a reward.
export function reduce(previous,action) {
  assertRule(previous && action && typeof action.type==='string','无效操作')
  const g=deepCopy(previous)
  if(g.ending) {
    assertRule(action.type==='continue' && g.victory && g.ending===g.victory,'此生已终')
    g.ending=null
    g.endedAt=null
    put(g,{title:'劫后余生',text:'天河已定，你暂留凡间。若修至真仙，随时可叩开天门。'})
    return g
  }
  if(g.sim) {
    switch(action.type) {
      case 'manual':
        assertRule(!g.sim.death,'请先继承')
        g.sim.manual=!g.sim.manual
        break
      case 'decide':
        assertRule(!g.sim.death,'请先继承')
        decide(g,g.sim,action.index)
        run(g)
        break
      case 'skip':
        assertRule(!g.sim.death,'请先继承')
        run(g,true)
        break
      case 'inherit': inherit(g,action.category); break
      default: throw new Error('镜中时间未结，主线暂时停驻')
    }
    return g
  }
  switch(action.type) {
    case 'rename': assertRule(nameOk(action.name),'名字可用一至八个汉字、字母、数字或间隔号'); g.hero.name=action.name; break
    case 'year': advance(g,action.plan); break
    case 'begin': start(g,action.route); run(g,!!action.quick); break
    case 'decide': decide(g,g,action.index); break
    case 'buy': purchase(g,action.item); break
    case 'use': useItem(g,action.item,action.all); break
    case 'ascend': assertRule(canAscend(g),'尚不可飞升'); doEnd(g,'ascend',ENDINGS.ascend.text);break
    default: throw new Error('操作不可用')
  }
  return g
}
