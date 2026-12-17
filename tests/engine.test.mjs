import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame, reduce, changes, applyEffects, rewards, lockedReason, offers, canAscend} from '../src/engine.js'
import {REALMS,ORIGINS,ITEMS,SKILLS,ROUTES,TRAITS,CATEGORIES,power,skillLevel,grade,life,tier,practice,business,neededPoints} from '../src/data.js'
import {ENDINGS,FATES,CROSSROADS,STORIES,MIRROR_TALES} from '../src/stories.js'
import {checkEvent,triggerEvent,pickEvent} from '../src/events.js'
import {parseSave} from '../src/storage.js'

const act=(g,type,props={})=>reduce(g,{type,...props})
const year=(g,plan='train')=>act(g,'year',{plan})
const start=(g,route='dao',quick=true)=>act(g,'begin',{route,quick})
const inherit=(g,category='realm')=>act(g,'inherit',{category})
const choose=(g,index)=>act(g,'decide',{index})
const saved=g=>parseSave(JSON.stringify(g))
const safe=(g)=>STORIES[g.pending].options.findIndex(o=>!lockedReason(o,g.hero,g,STORIES[g.pending])&&!o.fatal&&(!o.danger||power(g.hero)>=o.danger))
const fixture=(seed=12)=>newGame({seed})

test('16 岁开局，主线每过一年恰增加一次，无消耗和额外封顶',()=>{
  let g=fixture()
  assert.equal(g.uses,1)
  for(let age=17;age<=42;age++){
    const prior=g.hero.age,uses=g.uses
    g=year(g)
    assert.equal(g.uses,uses+1)
    assert.equal(g.hero.age,prior+1)
    assert.equal(g.uses,age-15)
    if(g.pending&&age<42) {
      const before=g
      assert.throws(()=>year(g),/抉择/)
      g=choose(g,safe(g))
      assert.equal(g.hero.age,before.hero.age)
      assert.equal(g.uses,before.uses)
    }
  }
  assert.equal(g.uses,27)
  assert.equal(g.pending,'final')
})
test('年中危机可反复推演，能解锁同一危机的新解法',()=>{
  let g=year(year(fixture()))
  const flood=STORIES.flood
  assert.equal(g.pending,'flood')
  assert.throws(()=>choose(g,0),/模拟/)
  assert.equal(g.uses,3)
  for(let i=2;i>=0;i--){
    const h=structuredClone(g.hero),seed=g.rand
    g=start(g,'sword',false)
    assert.equal(g.sim.pending,'flood')
    assert.equal(g.uses,i)
    assert.equal(g.hero.age,18)
    g=act(g,'skip')
    assert.deepEqual(g.hero,h)
    assert.equal(g.rand,seed)
    g=inherit(g,'skill')
    assert.equal(g.pending,'flood')
    assert.equal(g.uses,i)
    assert.deepEqual(g.hero.bag,h.bag)
    assert.equal(g.hero.xp,h.xp)
    assert.equal(g.hero.stones,h.stones)
    assert.equal(g.hero.age,18)
    assert.ok(g.clues.includes('flood'))
    assert.equal(lockedReason(flood.options[0],g.hero,g,flood),'')
    assert.deepEqual(saved(g),g)
  }
  assert.throws(()=>start(g),/积攒/)
  g=choose(g,0)
  assert.ok(g.hero.flags.includes('bell'))
  assert.equal(g.hero.merit,2)
  assert.equal(g.hero.bag.map,1)
  assert.equal(g.pending,null)
})
test('物品含财富，技能含各门熟练度，境界保留进度。三项严格互斥',()=>{
  const old=fixture(34)
  applyEffects(old.hero,{stones:6000,xp:810,page:8,ward:1,blade:1,trade:10,alchemy:3,sword:2})
  const pending=start(old,'trade')
  const delta=rewards(pending)
  for(const category of Object.keys(CATEGORIES)){
    const g=inherit(pending,category)
    assert.deepEqual(changes(g.hero,old.hero),delta[category])
    assert.equal(g.hero.age,old.hero.age)
    assert.deepEqual(g.hero.flags,old.hero.flags)
    assert.equal(g.hero.bag.blade,1)
    assert.equal(g.hero.merit,0)
    assert.equal(g.sim,null)
    assert.equal(g.runs.length,1)
    assert.throws(()=>inherit(g,category))
    assert.throws(()=>start(g))
    assert.equal(g.uses,0)
  }
  assert.ok(Object.keys(delta.skill).every(k=>SKILLS[k]))
  assert.ok(Object.keys(delta.goods).every(k=>ITEMS[k]||k==='stones'))
  assert.deepEqual(Object.keys(delta.realm),['xp'])
  assert.equal(delta.realm.xp,pending.sim.hero.xp-pending.hero.xp)
  assert.equal(pending.hero.age,16)
})
test('模拟消耗的钱和物不倒扣，基础资产不被复制',()=>{
  const initial=fixture()
  applyEffects(initial.hero,{stones:500,ward:2,pill:4,sword:5})
  const g=start(initial)
  g.sim.hero.stones=8
  g.sim.hero.bag={ward:1,pill:7}
  assert.deepEqual(rewards(g).goods,{pill:3})
  const result=inherit(g,'goods')
  assert.equal(result.hero.stones,530)
  assert.equal(result.hero.bag.ward,2)
  assert.equal(result.hero.bag.pill,7)
})
test('处于未结算状态时，主线时钟、商店、改名和第二次模拟一并冻结',()=>{
  const g=start(year(fixture()),'dao',false)
  const original=structuredClone(g)
  for (const action of [{type:'year',plan:'train'},{type:'buy',item:'pill'},{type:'begin',route:'sword'},{type:'rename',name:'无相'}]){
    assert.throws(()=>reduce(g,action),/主线/)
  }
  assert.throws(()=>inherit(g),/尚未结束/)
  assert.throws(()=>choose(g,99))
  assert.deepEqual(g,original)
  const dead=act(g,'skip')
  assert.throws(()=>act(dead,'skip'))
  assert.throws(()=>inherit(dead,'all'))
  assert.deepEqual(saved(dead),dead)
})
test('主线年度随机序列不受镜中分支干扰，命格抽取无法通过刷新重置',()=>{
  const g=fixture(559)
  assert.deepEqual(offers(g),offers(saved(g)))
  const active=start(g,'sword',false)
  assert.deepEqual(act(active,'skip'),start(g,'sword'))
  const returned=inherit(start(g,'trade'),'goods')
  assert.equal(returned.rand,g.rand)
  assert.equal(year(g).log.at(-1).text,year(returned).log.at(-1).text)
})
test('遍历开局种子与路线，模拟逐年推进、死因存在、每类收获非空、重放与最终财产一致',()=>{
  const seen=new Set(),tales=new Set()
  for(let seed=0;seed<150;seed++){
    const origin=Object.keys(ORIGINS)[seed%4]
    const g=newGame({seed,origin})
    assert.equal(new Set(Object.values(offers(g))).size,3)
    for(const route of Object.keys(ROUTES)) {
      const b=start(g,route)
      const sim=b.sim,h=sim.hero
      seen.add(sim.trait)
      assert.ok(sim.death)
      assert.equal(sim.death.age,h.age)
      assert.equal(sim.log.at(-1).kind,'death')
      assert.equal(h.age,g.hero.age+sim.elapsed)
      assert.ok(sim.elapsed>0&&sim.elapsed<=160)
      assert.equal(b.hero.age,16)
      const replay=structuredClone(g.hero)
      for(const row of sim.log){
        assert.ok(replay.age<=row.age)
        replay.age=row.age
        applyEffects(replay,row.fx||{})
        if(row.title)tales.add(row.title)
      }
      assert.deepEqual(changes(replay,h),{})
      for(const fx of Object.values(rewards(b)))assert.ok(Object.values(fx).some(n=>n>0))
      if(seed%22===0)assert.deepEqual(saved(b),b)
    }
  }
  assert.equal(seen.size,Object.keys(TRAITS).length)
  for(const story of CROSSROADS) assert.ok(tales.has(story.title),story.id)
})
test('主动决策与一键推演使用相同的状态机，镜内身故不令主线死亡',()=>{
  let g=fixture()
  g=year(year(g))
  g=start(g,'sword',false)
  const frozen=structuredClone(g.hero)
  let count=0
  while(!g.sim.death) {
    const s=STORIES[g.sim.pending]
    const i=s.options.findIndex(o=>!lockedReason(o,g.sim.hero,g,s))
    g=choose(saved(g),i)
    assert.deepEqual(g.hero,frozen)
    assert.equal(g.ending,null)
    count++
    assert.ok(count<=3)
  }
  assert.ok(count>=1)
  assert.equal(inherit(g,'realm').pending,'flood')
})
test('全程手动能越过第三次抉择，存档后继续至身故，随时可转回推演',()=>{
  const g=fixture(51)
  applyEffects(g.hero,{xp:38500,ward:60,sword:55})
  const before=start(g,'dao',false)
  let b=act(before,'manual')
  assert.equal(b.sim.rand,before.sim.rand)
  assert.equal(b.uses,before.uses)
  assert.equal(act(b,'manual').sim.manual,false)
  let count=0
  while(!b.sim.death) {
    const s=STORIES[b.sim.pending], h=b.sim.hero
    assert.equal(b.sim.manual,true)
    if(count===4){
      const off=act(b,'manual')
      assert.equal(off.sim.manual,false)
      assert.ok(act(off,'skip').sim.death)
      assert.ok(act(b,'skip').sim.death)
    }
    const i=s.options.findIndex(o=>!lockedReason(o,h,b,s)&&!o.fatal&&(!o.danger||power(h)>=o.danger))
    assert.ok(i>=0)
    b=choose(saved(b),i)
    assert.deepEqual(b.hero,g.hero)
    assert.ok(++count<=160)
  }
  assert.ok(count>7)
  assert.equal(b.sim.log.filter(e=>e.automatic).length,0)
  assert.equal(b.sim.death.title,'化道归墟')
  assert.throws(()=>act(b,'manual'))
  assert.equal(inherit(b).hero.age,g.hero.age)
})
test('主线角色、技能等级、货币结算、被动装备和消耗品',()=>{
  assert.throws(()=>newGame({name:'<html>'}))
  assert.equal(newGame({origin:'sword'}).hero.skills.sword,3)
  assert.equal(grade(3),2)
  for(let i=1;i<500;i++){
    assert.equal(grade(neededPoints(i)),i)
    assert.equal(grade(neededPoints(i)-1),i-1)
  }
  let g=fixture()
  assert.equal(practice(g.hero),16)
  assert.equal(business(g.hero),20)
  assert.throws(()=>act(g,'buy',{item:'pill'}),/灵石/)
  applyEffects(g.hero,{stones:920,herb:4})
  for(const item of ['jade','blade','seal','page','pill'])g=act(g,'buy',{item})
  assert.equal(g.hero.stones,265)
  assert.equal(practice(g.hero),24)
  assert.equal(business(g.hero),35)
  assert.equal(power(g.hero),5)
  assert.throws(()=>act(g,'buy',{item:'blade'}))
  assert.throws(()=>act(g,'use',{item:'blade'}))
  assert.throws(()=>act(g,'buy',{item:'__proto__'}))
  g=act(g,'use',{item:'page'})
  g=act(g,'use',{item:'pill'})
  assert.equal(g.hero.xp,25)
  assert.equal(skillLevel(g.hero,'sword'),1)
  g=act(g,'use',{item:'herb',all:true})
  assert.equal(life(g.hero),100)
  assert.equal(g.hero.bag.herb,undefined)
})
test('替身护佑可挡一次凶险，无法逃避主动碎镜或寿终',()=>{
  let g=fixture()
  g.pending='heron'
  g.hero.bag.ward=1
  g=choose(g,2)
  assert.equal(g.ending,null)
  assert.equal(g.hero.bag.ward,undefined)
  g.pending='heron'
  g=choose(g,2)
  assert.equal(g.ending,'fallen')
  assert.throws(()=>act(g,'continue'))
  g=fixture()
  g.pending='final'
  g.hero.bag.ward=1
  assert.equal(choose(g,4).ending,'sacrifice')
  g=fixture()
  g.hero.age=79
  g.uses=64
  g.hero.bag.ward=1
  g=year(g)
  assert.equal(g.ending,'old')
})
test('命簿有效性校验能拒绝损坏、越界、跨版本和原型污染的外来存档',()=>{
  const g=fixture()
  for(const raw of ['','{}','[]','{"__proto__":{}}',JSON.stringify({...g,version:-1}),JSON.stringify({...g,count:9}),JSON.stringify({...g,hero:{...g.hero,name:'<b>a'}}),JSON.stringify({...g,uses:-2}),JSON.stringify({...g,pending:'absent'}),'xx']) {
    assert.throws(()=>parseSave(raw))
  }
  assert.equal({}.injected,undefined)
  for(const pending of ['final','bronzeKey']) assert.throws(()=>saved({...g,pending}))
  const b=start(g)
  b.sim.log[0].fx.xp='1'
  assert.throws(()=>saved(b))
  g.hero.skills.echo=2
  assert.throws(()=>saved(g))
})
test('事件库过滤、权重层级、排除条件和触发后分支按预期执行',()=>{
  const h={value:1}
  const a={NoRandom:true}, b={exclude:x=>x.value===1}
  const c={weight:1,effect:{n:1},branch:[{condition:x=>x.value===2,event:{effect:{n:8}}}]}
  assert.equal(checkEvent(a,h),false)
  assert.equal(checkEvent(b,h),false)
  assert.equal(pickEvent([[a,b],[c,{weight:7}]],h,()=>0),c)
  assert.notEqual(pickEvent([[a,b],[c,{weight:7}]],h,()=>0.5),c)
  const count=triggerEvent(c,h,(x,fx)=>x.value+=fx.n)
  assert.equal(count.length,2)
  assert.equal(h.value,10)
  assert.equal(FATES.length+CROSSROADS.length+MIRROR_TALES.length,Object.keys(STORIES).length)
})


test('镜底秘藏跨三次模拟，只有选对对应继承才能打开下一重，最终解锁万我归舟',()=>{
  for(let seed=0;seed<32;seed++){
    let g=year(year(fixture(seed)))
    const b=start(g,'trade')
    assert.ok(rewards(b).goods.key)
    const wrong=inherit(b,'realm')
    assert.equal(wrong.hero.bag.key,undefined)
    assert.equal(start(wrong,'sword',false).sim.special,null)
    g=inherit(b,'goods')
    assert.equal(g.hero.bag.key,1)
    assert.throws(()=>act(g,'buy',{item:'key'}))
    const sword=start(saved(g),'sword')
    assert.equal(rewards(sword).skill.echo,1)
    assert.equal(inherit(sword,'realm').hero.skills.echo,0)
    g=inherit(sword,'skill')
    assert.equal(g.hero.skills.echo,1)
    g=inherit(start(g,'dao'),'realm')
    assert.ok(tier(g.hero)>=5)
    assert.equal(g.hero.age,18)
    assert.equal(g.uses,0)
    assert.equal(g.pending,'flood')
    while(g.hero.age<42) {
      if(g.pending)g=choose(g,safe(g))
      g=year(g)
    }
    assert.equal(g.pending,'final')
    g=choose(g,3)
    assert.equal(g.ending,'echoes')
    assert.equal(act(g,'continue').ending,null)
  }
})

test('四条守护天河的路径均可通关，胜利后还能继续修行，飞升和寿终不可复活',()=>{
  const g=fixture()
  g.hero.age=42
  g.uses=27
  g.pending='final'
  g.clues=FATES.map(s=>s.id)
  applyEffects(g.hero,{stones:5000,merit:8,key:1,echo:1,array:28,sword:18,xp:REALMS.at(-1).xp})
  const endNames=['lights','sky','fleet','echoes']
  for(const [i,k] of endNames.entries()) {
    const result=choose(g,i)
    assert.equal(result.ending,k)
    assert.equal(result.victory,k)
    const live=act(saved(result),'continue')
    assert.equal(live.ending,null)
    assert.ok(canAscend(live))
    const ascended=act(live,'ascend')
    assert.equal(ascended.ending,'ascend')
    assert.throws(()=>act(ascended,'continue'))
    live.hero.age=life(live.hero)-1
    live.uses=live.hero.age-15
    const dead=year(live)
    assert.equal(dead.ending,'old')
    assert.throws(()=>act(dead,'continue'))
  }
  assert.equal(Object.keys(ENDINGS).length,8)
})

test('模拟历史保留完整最近四十世，旧记可回查摘要，超长人生能保存',()=>{
  let g=fixture()
  g.hero.age=85
  g.uses=70
  applyEffects(g.hero,{xp:40000,ward:2})
  for(let n=0;n<43;n++){
    g=inherit(start(g,'dao'),'skill')
    assert.equal(g.count,n+1)
    assert.equal(g.hero.age,85)
    assert.ok(g.runs[0].log.length>0)
  }
  assert.equal(g.runs[40].log.length,0)
  assert.ok(g.runs[39].log.length>0)
  assert.equal(saved(g).count,43)
})
test('旧存档读入时补齐新增剑诀，保留原人物进度',()=>{
  const g=start(fixture(),'dao',false)
  delete g.hero.skills.echo
  delete g.sim.hero.skills.echo
  const n=saved(g)
  assert.equal(n.hero.skills.echo,0)
  assert.equal(n.sim.hero.skills.echo,0)
  assert.equal(n.uses,0)
  assert.deepEqual(n.sim.log,g.sim.log)
})
