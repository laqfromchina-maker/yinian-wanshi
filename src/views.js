import { REALMS, SKILLS, ITEMS, ORIGINS, ROUTES, TRAITS, CATEGORIES, ACTIONS, STAT_NAMES, tier, realm, nextRealm, life, power, practice, business, grade, skillLevel, neededPoints } from './data.js'
import { FATES, STORIES, ENDINGS, questFor, MIRROR_TALES } from './stories.js'
import { canAscend, rewards, offers, lockedReason, effectOf, useEffect, valueText } from './engine.js'
import { icon, pic, taiji, corners, decoration, birdArt } from './art.js'

export const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const fmt = n => n.toLocaleString('zh-CN')
const signed = n => (n>0?'+':'')+fmt(n)
const btn = (action, label, cls='', opts='') => `<button type="button" data-act="${action}" class="${cls}" ${opts}>${label}</button>`
const tool = (action, label, ic) => btn(action,icon(ic,21),'round tool',`title="${label}" aria-label="${label}"`)
const closeText = (s='我知道了')=>btn('close',s,'btn primary wide')
const empty = (art, title, message) => `<div class="empty">${pic(art)}<h3>${title}</h3><p>${message}</p></div>`
const arrow = icon('right',16,'sub-arrow')
const toolbar = (prefs,saveOk) => `<header class="mast">
  <div class="brand"><h1>一念万世</h1><span class="seal">修仙</span><span class="subtitle">人生模拟器</span></div>
  <nav class="tools" aria-label="游戏选项">
    ${saveOk?'':btn('settings',icon('info',17)+' 未保存','save-warning')}
    ${tool('sound',prefs.sound?'关闭音效':'开启音效',prefs.sound?'sound':'mute')}
    ${tool('help','玩法说明','question')}${tool('settings','设置与存档','gear')}
  </nav></header>`

const roleMenus=[['bag',3,'行囊'],['skills',4,'技能'],['self',6,'命格'],['shop',2,'坊市']]
function progress(h) {
  const curr=realm(h), next=nextRealm(h), left=h.xp-curr.xp
  const fill=next?100*left/(next.xp-curr.xp):100
  return `<div class="cultivation"><div class="stat progress-row">
    ${icon('lotus',22)}<span>修为</span><strong>${fmt(next?left:h.xp)}<small>${next?' / '+fmt(next.xp-curr.xp):' · 圆满'}</small></strong>
    <span class="target">${next?'下境 · '+next.name:'仙道圆满'}</span></div>
    <div class="meter"><i style="width:${fill}%"></i></div></div>`
}
function heroView(g,ui) {
  const h=ui.reel?.hero||g.sim?.hero||g.hero, frozen=!!(g.sim||g.ending)
  return `<aside class="identity" aria-label="人物">
    ${g.sim?`<div class="mirror-caption">${icon('lock',14)} 主线停驻在 ${g.hero.age} 岁</div>`:''}
    <div class="name-row">
      <button class="name-button" data-act="${frozen?'self':'rename'}" title="${frozen?'查看命格':'修改姓名'}"><b class="${Array.from(h.name).length>4?'long-name':''}">${esc(h.name)}</b>${frozen?'':icon('pencil',17)}</button>
      <button class="level-mark" data-act="realms" aria-label="查看境界 · ${realm(h).name}">${realm(h).name}</button>
      <span class="name-line"></span>
    </div>
    <div class="counts">
      <div class="stat">${icon('time',20)}<span>寿元</span><strong>${h.age}<small> / ${life(h)} 岁</small></strong></div>
      <i class="v-split"></i>
      <div class="stat">${icon('crystal',22)}<span>灵石</span><strong>${fmt(h.stones)}</strong>${frozen?'':btn('shop',icon('plus',13),'tiny-plus','title="前往坊市" aria-label="前往坊市"')}</div>
    </div>
    ${progress(h)}
    <nav class="quick-tools" aria-label="随身">
      ${roleMenus.map(([id,n,t])=>btn(id,`${pic(n)}<span>${t}</span>`,'quick','aria-label="'+t+'"')).join('')}
    </nav>
  </aside>`
}
function fxLine(fx={},ornate=false) {
  return Object.entries(fx).filter(([,v])=>v).map(([k,v])=>`<span class="gain ${v<0?'cost':''} ${ornate?'ornate':''}">${esc(STAT_NAMES[k])} ${signed(v)}${k==='longevity'?'年':''}</span>`).join('')
}
function logEntry(entry,i,list) {
  const current=i===list.length-1
  const n=entry.age
  const range=entry.from && entry.from<n
  const kind=esc(entry.kind||'')
  const age=range?`<small>${entry.from}–${n}</small>`:`<b>${n}</b>`
  const fx=fxLine(entry.fx)
  const tag=entry.title?`<span class="log-title">${esc(entry.title)}</span>`:''
  return `<article class="moment ${current?'current':''} ${kind}">
    <time>${age} 岁</time><div class="thread"><i></i></div>
    <div class="event-copy">
      ${tag?`<div class="moment-heading">${tag} ${entry.run?btn('run:'+entry.run,'回看'+arrow,'small-link'):''}${entry.automatic?'<span class="auto-note">顺势而行</span>':''}</div>`:''}
      ${entry.label?`<p class="chosen-text">你选择了「${esc(entry.label)}」。</p>`:''}
      <p>${esc(entry.text)}${entry.detail?'<span class="flavor">'+esc(entry.detail)+'</span>':''}</p>
      ${entry.note?`<div class="hint">${icon('star',18)}<span>${esc(entry.note)}</span></div>`:''}
      ${fx||entry.up||entry.year?`<div class="gains">${fx}${entry.up?'<span class="gain special">突破 · '+esc(entry.up)+'</span>':''}${entry.year?'<span class="gain chance">模拟 +1</span>':''}</div>`:''}
    </div></article>`
}
function timeline(list,cls='') {
  return `<div class="timeline ${cls}" role="region" tabindex="0" aria-label="人生经历">${list.map(logEntry).join('')}</div>`
}
function tabs(g,ui) {
  return `<div class="tabs" role="navigation" aria-label="命簿">
    ${[['home','book','本世年谱'],['records','history','模拟记录'],['clues','oracle','天机簿']].map(([id,ic,l])=>{
      const count=id==='records'?g.count:0
      const badge=count?'<span class="counter">'+count+'</span>':''
      return btn('tab:'+id,icon(ic,21)+l+badge+(id==='clues'&&ui.newClues?'<i class="unread"></i>':''),'tab '+(ui.tab===id?'selected':''),'aria-current="'+(ui.tab===id?'page':'false')+'"')
    }).join('')}${birdArt()}
  </div>`
}
const simButton = g => btn('simulate',taiji()+'<b>'+(g.uses?'开启模拟':'暂无次数')+'</b><span class="stock">'+g.uses+' 次</span>','btn primary sim-button',g.uses?'title="消耗 1 次机会，主线时间静止"':'disabled title="度过一年后获得 1 次机会"')
const yearButton=btn('year','<b>度过一年</b>'+icon('fast',19),'btn secondary year-button','title="按所选行止度过一年，模拟次数 +1"')
function actionShelf(g,ui) {
  const h=g.hero
  const notes={train:'修为 +'+practice(h),roam:'偶遇机缘',trade:'灵石 +'+business(h)}
  return `<div class="action-shelf">
      ${decoration(g.uses?'本年行止':'度过一年，模拟 +1')}
      <div class="plans" role="group" aria-label="本年行止">${Object.entries(ACTIONS).map(([id,a])=>
        btn('plan:'+id,pic(a.icon)+`<span class="card-words"><b>${a.name}</b><small>${notes[id]}</small></span><i class="checked">${icon('check',13)}</i>`,'plan selectable','aria-pressed="'+(id===ui.plan)+'"')).join('')}</div>
      <div class="main-actions">${simButton(g)}${yearButton}</div>
    </div>`
}

function storyView(g,owner) {
  const h=owner.hero,s=STORIES[owner.pending]
  const options=s.options.map((o,index)=>{
    const why=lockedReason(o,h,g,s)
    const check=o.danger?'战力 '+power(h)+' / '+o.danger:''
    const risky=o.fatal || power(h)<o.danger
    const badge=o.oracle?`<span class="oracle-badge">天机</span>`:''
    const effect=effectOf(o,h)
    const gain=Object.entries(effect).map(([k,v])=>k==='echo'?'习得归潮剑诀':valueText(k,v)).join(' · ')
    const note=why || [check,risky?(o.fatal?'此生终结':'有性命之危'):gain].filter(Boolean).join('　')
    return btn('choose:'+index,`<span class="option-copy"><b>${badge}${o.label}</b><small>${note}</small></span>${why?icon('lock',17):arrow}`,'option '+(o.oracle?'foreseen ':'')+(risky?'danger':''),why?'disabled':'')
  }).join('')
  return `<div class="decision">
    <div class="decision-story">${pic(s.icon)}<div><h3>${s.title}</h3><p>${s.text}</p></div></div>
    <div class="option-list" role="group" aria-label="选择行动">${options}</div>
    ${s.clue && g.clues.includes(s.id)?`<div class="clue-hint">${icon('star',17)}${s.clue}</div>`:''}
  </div>`
}
function pendingView(g) {
  return `<div class="subhead"><span>${g.hero.age} 岁 · 本世抉择</span>${btn('fullLog','回看年谱'+arrow,'small-link')}</div>
    <div class="scroll-area decision-area">${storyView(g,g)}</div>
    <div class="bottom-row decision-bottom">${simButton(g)}<p>${g.uses?'可先模拟，再做决定。':'请先从上方选择一项。'}</p></div>`
}

function recordCard(r) {
  return btn('run:'+r.id,`${pic(ROUTES[r.route].icon)}<div class="record-body">
    <h3>第 ${r.id} 世 <i>·</i> ${ROUTES[r.route].name} <small>${r.age}–${r.end} 岁</small></h3>
    <p>${esc(r.realm)}境 · ${esc(r.cause)} <span>继承${CATEGORIES[r.category].name}</span></p>
  </div>${arrow}`,'record-card')
}
function bookPage(g,ui) {
  const clues=ui.tab==='clues'
  const task=questFor(g.hero)
  const well=task?task.hint:'铜鱼钥、归潮剑诀与化神境已齐。天河倾覆之时，可以接回镜中诸身。'
  const progress=task?MIRROR_TALES.indexOf(task):3
  const guide=`<div class="well-guide">${pic(6)}<div><h3>镜底秘藏 <small>${progress} / 3</small></h3><p>${well}</p></div></div>`
  const content=clues?`<div class="clue-stack">${guide}${FATES.map(s=>{
    const unlocked=g.clues.includes(s.id)
    const passed=s.age<g.hero.age||(s.age===g.hero.age&&g.pending!==s.id)
    return `<div class="prophecy ${unlocked?'':'obscure'}">
      <span class="clue-age">${s.age} 岁</span><div>
      <h3>${unlocked||passed?s.title:'未显之事'}<small>${passed?'已历':unlocked?'已知晓':'待探'}</small></h3>
      <p>${unlocked?s.clue:passed?'此年已过，往事随江水远去。':'在模拟中走到这一年，即可窥见天机。'}</p></div>${unlocked?icon('star',21):icon('lock',17)}</div>`
  }).join('')}</div>`:g.runs.length?`<div class="records">${g.runs.map(recordCard).join('')}</div>`:empty(6,'镜中尚无前尘','完成一次模拟并继承收获后，就能在这里回看那一生。')
  return `<div class="subhead"><span>${clues?'已见天机 '+g.clues.length+' / '+FATES.length:'共历 '+g.count+' 世'}</span><span class="muted">${clues?'所见皆可铭记，不占继承名额':'主线 '+g.hero.age+' 岁'}</span></div>
  <div class="scroll-area page-content">${content}</div>
  <div class="bottom-row">${btn('tab:home',icon('left',17)+' 返回本世','btn secondary')}${simButton(g)}</div>`
}
function mainView(g,ui) {
  if(g.ending) return endingView(g)
  if(g.sim) return mirrorView(g,ui)
  return tabs(g,ui)+(ui.tab!=='home'?bookPage(g,ui):g.pending?pendingView(g):
    `${canAscend(g)?btn('ascend',icon('star',16)+' 真仙圆满 · 叩开天门 '+arrow,'ascend'):''}
     <div class="log-window">${timeline(g.log,g.log.length===3?'main-log opening':'main-log')}</div>${actionShelf(g,ui)}`)
}
export function screen(g,ui) {
  return `<div class="stage ${g.sim?'in-mirror':''}">
    ${toolbar(ui.prefs,ui.saveOk)}
    <div class="stage-content">${heroView(g,ui)}
      <section class="parchment ${g.sim?'other-life':''}" aria-label="${g.sim?'模拟人生':'本世命簿'}">
        <div class="paper-scenery"></div><div class="inner-line"></div>${corners()}
        <div class="sheet">${mainView(g,ui)}</div>
      </section>
    </div>
  </div>`
}

function mirrorView(g,ui) {
  const b=g.sim
  const head=`<div class="mirror-head"><div>${taiji()}<h2>镜中一生 <small>第 ${g.count} 世</small></h2></div>
    ${btn('fullLog',icon('book',17)+' 回看此世','small-link')}</div>`
  if(ui.reel) return head+reelView(g,ui)
  if(b.death) return head+endMirror(g,ui)
  return head+`<div class="mirror-info">
    <span>${ROUTES[b.route].name} · ${b.hero.age} 岁</span>
    ${btn('trait',TRAITS[b.trait].name+' '+icon('info',14),'trait-info')}
    <span>战力 ${power(b.hero)}</span>
  </div>
  <div class="scroll-area sim-scroll">
    ${timeline(b.log,'mini-log')}
    ${decoration('命途抉择')}
    ${storyView(g,b)}
  </div>
  <div class="bottom-row mirror-actions">
    ${btn('manual',`<span><i>${icon('check',14)}</i>全程手动</span><small>${b.manual?'每次抉择都由你决定':'再选 '+Math.max(1,3-b.choices)+' 次后自动推演'}</small>`,
      'manual-choice','role="switch" aria-checked="'+!!b.manual+'"')}
    ${btn('skip','一键推演至终 '+icon('fast',15),'btn secondary','title="按当前方向自动选择并推演到身故"')}
  </div>`
}
const detailedEffects = (g,category,fx) => {
  const h=g.hero
  if(category==='realm') {
    const after={...h,xp:h.xp+fx.xp}
    return `<span class="reward-stat">${realm(h).name} → ${realm(after).name}</span>
      <span>累计修为 ${fmt(h.xp)} → ${fmt(after.xp)}</span><span>寿元 ${life(h)} → ${life(after)} 岁</span>`
  }
  if(category==='skill') {
    return Object.entries(fx).map(([k,v])=>`<span>${SKILLS[k].name} +${v} <small>（${skillLevel(h,k)} → ${grade(h.skills[k]+v)} 级）</small></span>`).join('')
  }
  return fxLine(fx)
}
function endMirror(g,ui) {
  const b=g.sim, r=rewards(g)
  const selected=ui.legacy
  const goods=Object.entries(r.goods).reduce((a,[k,v])=>a+(k!=='stones'?v:0),0)
  const numbers={goods:'灵石 +'+fmt(r.goods.stones||0)+' · '+goods+' 件',skill:Object.keys(r.skill).length+' 门技艺',realm:realm(b.hero).name+' · +'+fmt(r.realm.xp)}
  const cards=Object.entries(CATEGORIES).map(([id,t])=>btn('select:'+id,`${pic(t.icon)}
    <b>${t.name}</b><small>${numbers[id]}</small><i class="checked">${icon('check',13)}</i>`,
    'selectable legacy','aria-pressed="'+(selected===id)+'"')).join('')
  const rare=r.goods.key?'铜鱼钥':r.skill.echo?'归潮剑诀':''
  const note=rare?'本次发现「'+rare+'」，选择'+(r.goods.key?'物品':'技能')+'即可带回。':b.discovered.length?'另记下 '+b.discovered.length+' 条天机，不占继承名额。':'只能带回一类收获，主线时间不变。'
  return `<div class="scroll-area legacy-content">
    <div class="obit"><h3><span class="red-label">身故</span>${b.death.age} 岁 · ${esc(b.death.title)}</h3>
      <p>${esc(b.death.reason)}</p></div>
    ${decoration('择一继承')}
    <div class="legacy-cards">${cards}</div>
    <div class="reward-preview" aria-live="polite">
      ${selected?`<h4>${CATEGORIES[selected].text}${selected==='skill'?' · 数值为熟练度':''}</h4>
      <div class="reward-gains">${detailedEffects(g,selected,r[selected])}</div>`:'<h4>选择上方一项，查看带回主线的收获。</h4>'}
    </div>
  </div>
  <div class="inherit-footer"><p>${icon('star',16)} ${note}</p>
    ${btn('inherit',selected?'继承'+CATEGORIES[selected].name+'，回到 '+g.hero.age+' 岁':'请先选择继承项','btn primary wide',selected?'':'disabled')}</div>`
}
function endingView(g) {
  const ending=ENDINGS[g.ending]
  return `<div class="end-view scroll-area">
    ${pic(g.victory?1:6)}
    <h4>本世结局</h4><h2>${ending.name}</h2>
    <p>${esc(g.endedAt)}</p>${ending.text===g.endedAt?'':'<p>'+ending.text+'</p>'}
    <div class="end-stats"><b>${g.hero.age} 岁</b> · ${realm(g.hero).name} · 经历 ${g.count} 次模拟</div>
    ${btn('fullLog','回看本世年谱 '+arrow,'small-link')}
    </div><div class="bottom-row">
    ${btn('restart','再启一世','btn secondary')}
    ${g.victory&&g.ending===g.victory?btn('continue','留在人间，继续修行','btn primary'):btn('export','保存此生命簿','btn primary')}</div>`
}

function startPanel(g,ui) {
  const traits=offers(g)
  return `<p class="intro">消耗 1 次，从 <em>${g.hero.age} 岁</em> 入镜。本世时间停驻。</p>
    ${decoration('选择模拟方向')}
    <div class="route-list">
      ${Object.entries(ROUTES).map(([k,t])=>{
        const trait=TRAITS[traits[k]]
        const special=questFor(g.hero)
        const tip=special?.route===k && g.hero.age!==42?'<small class="route-cue">'+icon('star',14)+' 镜中机缘 · '+special.title+'</small>':''
        return btn('route:'+k,`${pic(t.icon)}<span class="route-text"><b>${t.name}</b><span>${t.text}</span>
          <small><strong>${trait.name}</strong> ${trait.text}</small>${tip}</span><i class="checked">${icon('check',13)}</i>`,
          'route selectable','aria-pressed="'+(ui.route===k)+'"')
      }).join('')}
    </div>
    <p class="muted center">命格仅在镜中生效，身故后择一类继承。</p>`
}
function startControls() {
  return `<div class="modal-actions start-controls">
      ${btn('quick',icon('fast',17)+' 一键推演','btn secondary','title="由镜中人做完所有选择"')}
      ${btn('begin','入镜模拟 '+icon('next',20),'btn primary')}</div>`
}
function biography(h,origin) {
  const o=ORIGINS[origin]
  const labels={bell:'守住渡口',boat:'不沉之舟',river:'河阵传人',doctor:'药谷故人'}
  return `<div class="origin-head">${pic(o.icon)}<div><h3>${o.name} · ${o.talent}</h3><p>${o.text}</p></div></div>
    ${decoration('此身所系')}
    <div class="person-numbers">
      ${[['战力',power(h)],['人望',h.merit],['寿元',life(h)+' 岁']].map(([k,n])=>`<div><small>${k}</small><b>${n}</b></div>`).join('')}
    </div>
    <p class="explain">每提升一境，战力增加 5 点。御剑术每级增加 2 点，阵法每级增加 1 点，照夜剑增加 5 点，归潮剑诀增加 4 点。人望来自你在本世帮助过的人。</p>
    ${h.flags.length?'<div class="gains">'+h.flags.map(f=>'<span class="gain ornate">'+labels[f]+'</span>').join('')+'</div>':''}
    ${h.trait?'<p class="trait-box">镜中命格 · '+TRAITS[h.trait].name+'　'+TRAITS[h.trait].text+'</p>':''}
    <div class="modal-actions">${btn('realms','查看境界','btn secondary')}${btn('close','合卷','btn primary')}</div>`
}
function skillList(h) {
  return `<p class="intro">当前战力 <em>${power(h)}</em>。技艺按熟练度逐级提升，学到的进度会完整保留。</p>
    ${Object.entries(SKILLS).map(([k,s])=>{
      if(s.unique) {
        return h.skills[k]?`<div class="row-item">${pic(s.icon)}<div><h3>${s.name} <em>绝学 · 已掌握</em></h3><p>${s.text}</p></div></div>`:''
      }
      const rank=skillLevel(h,k), now=h.skills[k]-neededPoints(rank), total=rank+1
      return `<div class="row-item">${pic(s.icon)}<div><h3>${s.name} <em>${rank} 级</em></h3>
        <p>${s.text}</p><div class="skill-progress"><i><b style="width:${now/total*100}%"></b></i>熟练度 ${now} / ${total}</div></div></div>`
    }).join('')}${closeText('合卷')}`
}
function itemsPanel(g,shop,h) {
  const frozen=!!(g.sim||g.ending)
  const held=Object.keys(ITEMS).filter(k=>shop?!ITEMS[k].rare:h.bag[k])
  const all=held.map(k=>{
    const item=ITEMS[k],n=h.bag[k]||0, owned=item.unique&&n>0
    const info=item.use?Object.entries(useEffect(h,k)).map(([key,x])=>valueText(key,x)).join(''):''
    const label=shop?(owned?'已拥有':item.price+' 灵石'):(item.use?'使用':item.rare?'已随身':item.unique?'已佩戴':'自动触发')
    const action=shop?'buy':'use'
    const off=frozen || (shop?owned||h.stones<item.price:!item.use)
    return `<div class="row-item stock-item">
      ${pic(item.icon)}<div><h3>${item.name} <small>${shop?'持有 ': '× ' }${n}</small></h3>
      <p>${item.text}</p>${info?'<small class="effect-note">'+info+'</small>':''}</div>
      <div class="stock-actions">${btn(action+':'+k,label,'mini-btn',off?'disabled':'')}
      ${!shop&&!off&&n>1?btn('useAll:'+k,'全部使用','small-link'):''}</div>
    </div>`
  }).join('')
  return `<div class="shop-header">${icon('crystal',19)} 灵石 <b>${fmt(h.stones)}</b>
    ${btn(shop?'bag':'shop',(shop?'我的行囊':'前往坊市')+arrow,'small-link')}</div>
    ${frozen?'<p class="muted center">当前只可查看，回到主线后可交易和使用物品。</p>':''}
    ${all||empty(3,'行囊尚空','可用灵石在坊市购入物品，或从模拟中带回宝物。')}
    ${closeText('合卷')}`
}
function realmList(h) {
  return `<p class="intro">当前累计修为 <em>${fmt(h.xp)}</em>。修为达到所需数值即自动突破，进度条显示本境积累。</p>
    <div class="realm-list"><div class="realm-row labels"><span>境界</span><span>累计修为</span><span>基础寿元</span></div>
    ${REALMS.map((r,i)=>`<div class="realm-row ${i===tier(h)?'here':''}"><span>${r.name}${i===tier(h)?' · 当前':''}</span><span>${fmt(r.xp)}</span><span>${r.life} 岁</span></div>`).join('')}</div>
    ${closeText('合卷')}`
}
function runPanel(g,id) {
  const r=g.runs.find(item=>item.id===Number(id))
  if(!r) return '<p>尚无记录</p>'
  return `<div class="run-fact">${pic(CATEGORIES[r.category].icon)}<div><h3>${ROUTES[r.route].name} · ${TRAITS[r.trait].name}</h3>
    <p>${r.age}–${r.end} 岁 · 继承${CATEGORIES[r.category].name}</p>
    <div class="gains">${fxLine(r.fx)}</div></div></div>
    ${r.discovered.length?'<p class="hint">窥见天机 · '+r.discovered.map(id=>STORIES[id].title).join('、')+'</p>':''}
    ${r.log.length?timeline(r.log,'in-popup'):'<p class="intro">此页为早年摘要。最近四十世保留完整经历。</p>'}
    ${closeText('合卷')}`
}


function settingsPanel(g,ui) {
  const pref=(k,t)=>btn('pref:'+k,'<span>'+t+'</span><i></i>','switch','role="switch" aria-checked="'+ui.prefs[k]+'"')
  return `<div class="switches">${pref('sound','游戏音效')}${pref('motion','场景动效')}${pref('large','放大叙事文字')}</div>
    ${decoration('存档')}
    <p class="explain">${ui.saveOk?'进度已自动保存在此浏览器。换设备或清理缓存前，记得导出存档。':'浏览器禁止或无法继续本地保存，请导出存档，避免进度丢失。'}</p>
    <div class="modal-actions">
      ${btn('import',icon('upload',17)+' 导入存档','btn secondary')}
      ${btn('export',icon('download',17)+' 导出存档','btn secondary')}
    </div>
    ${btn('restart',icon('replay',17)+' 重新开始','text-btn danger wide')}
    ${btn('credits','关于游戏与开源许可 '+arrow,'small-link centered-link')}`
}
function restartPanel(g,ui) {
  return `<p class="intro">从十六岁重新开始，当前人生、模拟记录和天机会被替换。可先${btn('export','导出存档','small-link')}。</p>
    <label class="edit-name"><span>姓名</span><input id="new-name" autocomplete="off" maxlength="8" value="${esc(ui.newName??g.hero.name)}"></label>
    ${decoration('选择出身')}
    <div class="origin-grid">
      ${Object.entries(ORIGINS).map(([k,o])=>btn('origin:'+k,`${pic(o.icon)}<div><b>${o.name}</b><p>${o.text}</p></div><i class="checked">${icon('check',13)}</i>`,'origin selectable','aria-pressed="'+(ui.origin===k)+'"')).join('')}
    </div><div class="modal-actions">${btn('close','取消','btn secondary')}${btn('reset','确认重开','btn primary')}</div>`
}
function helpPanel() {
  const points=[
    [6,'每过一年，攒一次机会','十六岁得镜时已有 1 次。选一种本年行止，再点「度过一年」，年龄和模拟机会各加一。不用就一直留着，可以在同一年连用多次。'],
    [1,'从此刻出发，走完另一生','选择方向和随之而来的临时命格。入镜后默认亲自做前三次抉择，之后按方向自动推演。打开「全程手动」就能亲自做完每次抉择，也可随时一键推演到身故。'],
    [3,'三类收获，只能继承一类','物品包括新增的灵石与宝物。技能保留各门技艺新增的熟练度。境界带回全部新增修为，包括未突破的进度。旧物不会复制，镜中花费不会倒扣。'],
    [4,'看过的未来，就是天机','经历过的关键事件会记在天机簿。回到本世，某些危局就有了新解法，不占继承名额。即使遇到抉择，也能先模拟再决定。'],
    [7,'别忘了活在本世','修为满后自动突破。战力不足时强闯危险选项可能身故。灵石可在坊市购买丹药、剑谱与护身符。42 岁天河倾覆，届时可凭剑术、阵法与人望，或财富渡劫。']
  ]
  return points.map(([n,t,x])=>`<div class="row-item help-point">${pic(n)}<div><h3>${t}</h3><p>${x}</p></div></div>`).join('')+closeText()
}
const panelNames={simulate:'开启模拟',self:'命格与身世',bag:'随身行囊',shop:'青溪坊市',skills:'所学技能',realms:'修行境界',rename:'改换姓名',fullLog:'人生年谱',run:'模拟记录',trait:'镜中命格',settings:'设置与存档',restart:'再启一世',help:'玩法说明',credits:'关于一念万世',confirm:'确认选择',load:'导入存档',ascend:'叩开天门',useAll:'全部使用'}
const confirmBtns = (label,act)=>`<div class="modal-actions">${btn('close','再想想','btn secondary')}${btn(act,label,'btn primary')}</div>`
function panelContent(g,ui,key,id) {
  const h=ui.reel?.hero||g.sim?.hero||g.hero
  switch(key){
    case 'simulate':return startPanel(g,ui)
    case 'self':return biography(h,h.origin)
    case 'bag':return itemsPanel(g,false,h)
    case 'shop':return itemsPanel(g,true,h)
    case 'skills':return skillList(h)
    case 'realms':return realmList(h)
    case 'rename':return `<label class="edit-name"><span>姓名</span><input id="name" value="${esc(g.hero.name)}" autocomplete="off" maxlength="8" placeholder="输入一至八个字"></label><p class="muted">支持汉字、字母、数字和间隔号。</p>${confirmBtns('确定','nameOk')}`
    case 'fullLog':return timeline(g.sim?.log??g.log,'in-popup')+closeText('合卷')
    case 'run':return runPanel(g,id)
    case 'trait':return `<div class="origin-head">${pic(6)}<div><h3>${TRAITS[h.trait].name}</h3><p>${TRAITS[h.trait].text}仅本次模拟有效。</p></div></div>${closeText('合卷')}`
    case 'settings':return settingsPanel(g,ui)
    case 'restart':return restartPanel(g,ui)
    case 'help':return helpPanel()
    case 'load':return `<p class="intro">将用「${esc(ui.imported.hero.name)}」${ui.imported.hero.age} 岁的存档替换当前进度。${ui.imported.sim?'该存档中还有一次未结算的模拟。':''}</p>${confirmBtns('确认导入','loadOk')}`
    case 'confirm':{
      const o=STORIES[(g.sim||g).pending].options[id]
      const safe=!o.fatal&&(g.sim?.extraLife||h.bag.ward)
      return `<p class="intro">${o.label}。${safe?'这次选择将消耗'+(g.sim?.extraLife?'一次命格护佑。':'一张替身符。'):g.sim?'这会结束本次模拟，随后可选择继承。':'这会结束主线人生。可以先借古镜探一探别的路。'}</p>${confirmBtns('确认选择','risk:'+id)}`
    }
    case 'useAll':return `<p class="intro">一次使用行囊中的 ${h.bag[id]} 件${ITEMS[id].name}，确认吗？</p>${confirmBtns('全部使用','many:'+id)}`
    case 'ascend':return `<p class="intro">登临仙界后，此段人间往事将正式完结。</p>${confirmBtns('叩开天门','ascendOk')}`
    case 'credits':return `<p class="intro"><strong>一念万世 · v${esc(document.querySelector('meta[name="version"]').content)}</strong><br>© 2026 laqfromchina-maker · MIT 许可证<br>由 GPT-6.3 Astra 辅助开发。</p>
      <p class="explain">事件筛选与分支机制改编自 VickScarlet / remake。故事和双时间线系统为本作独立创作，场景与道具图由 AI 生成。</p>
      <p class="explain">字体使用马善政毛笔楷书与 Noto Serif CJK SC 的子集。第三方代码与字体各自保留原许可。</p>
      ${Object.entries(LICENSES).map(([k,v])=>`<details><summary>${k}</summary><pre>${esc(v)}</pre></details>`).join('')}${closeText('合卷')}`
  }
  return ''
}
export function modalView(g,ui,key,id) {
  return `<div class="modal-paper">${corners()}<div class="modal-head"><h2 id="modal-title">${panelNames[key]}${key==='run'?' · 第 '+Number(id)+' 世':''}</h2>
    ${btn('close',icon('close',22),'close','aria-label="关闭"')}</div>
    <div class="modal-content">${panelContent(g,ui,key,id)}</div>${key==='simulate'?startControls():''}</div>`
}

function reelView(g,ui) {
  const r=ui.reel,b=g.sim, done=r.visible===b.log.length
  return `<div class="mirror-info reel-bar">
    <span>${ROUTES[b.route].name} · ${r.hero.age} 岁</span>
    <span class="reel-state">${done?'此生已尽':r.paused?'已暂停':'镜中推演中…'}</span>
    <span>${r.visible} / ${b.log.length}</span>
  </div>
  <div class="reel-window">${timeline(b.log.slice(0,r.visible),'main-log reel')}</div>
  <div class="bottom-row reel-actions">
    ${done?btn('fullLog','回看一生','btn secondary'):btn('pause',r.paused?'继续推演':'暂停','btn secondary')}
    ${done?'':btn('faster',r.speed+' 倍速','btn secondary')}
    ${btn('settle',done?'选择继承':'直达结算'+icon('fast',16),'btn primary')}
  </div>`
}
