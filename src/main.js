import { ITEMS, CATEGORIES, power, realm } from './data.js'
import { STORIES } from './stories.js'
import { newGame, reduce, applyEffects } from './engine.js'
import { screen, modalView } from './views.js'
import { parseSave, readSave, save, readPrefs, writePrefs } from './storage.js'

const app = document.querySelector('#app')
const popup = document.querySelector('#popup')
const toast = document.querySelector('#toast')
const fileInput = document.querySelector('#file')
let game = readSave() || newGame()
const ui = {
  tab:'home', plan:'train', route:game.sim?.route||'dao', origin:'brook', prefs:readPrefs(), newClues:false,
  legacy:null, popup:null, imported:null, saveOk:save(game), newName:undefined,
}
if(game.sim?.death) ui.legacy=preferred(game.sim.route)
let toastTimer, ctx, reelTimer
function message(text,warning=false) {
  clearTimeout(toastTimer)
  if(toast.parentElement!==(popup.open?popup:document.body)) (popup.open?popup:document.body).append(toast)
  toast.textContent=text
  toast.className=warning?'warning show':'show'
  toastTimer=setTimeout(()=>toast.classList.remove('show'),warning?4000:2300)
}
function chime(type='tap') {
  if(!ui.prefs.sound) return
  try {
    ctx ||= new AudioContext()
    if (ctx.state==='suspended') ctx.resume()
    const notes={tap:[587.33], start:[293.66,440,587.33,880], year:[440,659.25], inherit:[392,587.33,659.25,880], death:[440,329.63,220]}
    const wave=notes[type]||notes.tap
    wave.forEach((frequency,i)=>{
      const o=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+i*0.115, long=wave.length>1
      o.type='sine'
      o.frequency.setValueAtTime(frequency,start)
      gain.gain.setValueAtTime(0.0001,start)
      gain.gain.exponentialRampToValueAtTime(long?0.085:0.045,start+0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001,start+(long?1.2:0.25))
      o.connect(gain);gain.connect(ctx.destination);o.start(start);o.stop(start+1.4)
    })
  } catch { /* Nonessential on devices without Web Audio. */ }
}
function preferred(route) { return ({dao:'realm',sword:'skill',trade:'goods'})[route] }
function configureBody() {
  document.body.classList.toggle('still',!ui.prefs.motion)
  document.body.classList.toggle('bigger',ui.prefs.large)
  document.body.classList.toggle('dreaming',!!game.sim)
}
function setScroll() {
  const history=app.querySelector('.main-log')
  if(history) {
    if(history.classList.contains('opening')){
      history.classList.remove('snug','terse')
      // Keep the rule about yearly charges in sight even on short screens.
      if(history.scrollHeight>history.clientHeight) history.classList.add('snug')
      if(history.scrollHeight>history.clientHeight+1) history.classList.add('terse')
    }
    history.scrollTop=history.classList.contains('opening') ? 0 : history.scrollHeight
    history.classList.toggle('shaded',history.scrollTop>14)
    history.onscroll=()=>history.classList.toggle('shaded',history.scrollTop>14)
  }
  const sim=app.querySelector('.sim-scroll')
  if(sim) {
    const decision=sim.querySelector('.decision')
    if (decision) {
      const buttonList=decision.querySelector('.option-list')
      const space=sim.clientHeight-buttonList.getBoundingClientRect().bottom+decision.getBoundingClientRect().top
      const topOffset=space<60?7:55
      const target=sim.scrollTop+decision.getBoundingClientRect().top-sim.getBoundingClientRect().top-topOffset
      sim.classList.toggle('near-choice',topOffset===7)
      sim.scrollTop=Math.max(0,Math.min(sim.scrollHeight-sim.clientHeight,target))
      sim.classList.toggle('shaded',sim.scrollTop>14)
      sim.onscroll=()=>sim.classList.toggle('shaded',sim.scrollTop>14)
    }
  }
}
function render({preserve=false}={}) {
  configureBody()
  const oldScroll=preserve?app.querySelector('.scroll-area')?.scrollTop:null
  const oldLog=preserve?app.querySelector('.main-log')?.scrollTop:null
  const focused=document.activeElement?.dataset?.act
  app.innerHTML=screen(game,ui)
  setScroll()
  if(oldScroll!=null && app.querySelector('.scroll-area')) app.querySelector('.scroll-area').scrollTop=oldScroll
  if(oldLog!=null && app.querySelector('.main-log')) app.querySelector('.main-log').scrollTop=oldLog
  if(focused && !popup.open) app.querySelector('[data-act="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true})
}
function show(key,id,keepScroll=false) {
  if(ui.reel) clearTimeout(reelTimer)
  const current=popup.querySelector('.modal-content')?.scrollTop||0
  const focusKey=popup.open?document.activeElement?.dataset?.act:null
  ui.popup={key,id}
  popup.dataset.page=key
  popup.setAttribute('aria-labelledby','modal-title')
  popup.innerHTML=modalView(game,ui,key,id)
  if(!popup.open) popup.showModal()
  if(keepScroll) popup.querySelector('.modal-content').scrollTop=current
  if(key==='rename') {popup.querySelector('input').focus(); popup.querySelector('input').select()}
  else if(focusKey) popup.querySelector('[data-act="'+CSS.escape(focusKey)+'"]')?.focus({preventScroll:true})
}
function dismiss() {
  ui.popup=null
  if(popup.open) popup.close()
  if(ui.reel) scheduleReel()
  if(toast.parentElement!==document.body) document.body.append(toast)
}
function animateChange(what) {
  if(!ui.prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el=app.querySelector(what)
  if(el?.animate) el.animate([{opacity:0.52,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:340,easing:'ease-out'})
}
function transact(action,{stay=false,quiet=false}={}) {
  const former=game, next=reduce(game,action)
  game=next
  ui.saveOk=save(game)
  if(!stay) dismiss()
  ui.tab='home'
  if(next.sim?.death && !former.sim?.death) {
    ui.legacy=preferred(game.sim.route)
    if(action.type==='decide' && former.sim && next.sim.log.length>former.sim.log.length+1){
      const visible=former.sim.log.length+1
      const hero=structuredClone(game.hero)
      hero.trait=game.sim.trait
      ui.reel={visible,hero,paused:false,speed:1}
      for(const entry of game.sim.log.slice(0,visible)) applyFrame(entry)
      scheduleReel()
    }
  }
  if(action.type==='inherit') ui.newClues=ui.newClues||game.clues.length>former.clues.length
  render({preserve:stay})
  if(stay && ui.popup) show(ui.popup.key,ui.popup.id,true)
  if(!quiet) {
    const sound=game.sim?.death&&!ui.reel?'death':({begin:'start',year:'year',inherit:'inherit'})[action.type]
    chime(sound)
    if(!stay) animateChange(['year','inherit'].includes(action.type)&&!game.pending?'.main-log .current':'.sheet')
  }
  if(action.type==='inherit') message('已继承'+CATEGORIES[action.category].name+' · 回到本世 '+game.hero.age+' 岁')
  if(!ui.saveOk)message('暂时无法自动保存，请在设置中导出存档。',true)
}
function replaceGame(g) {
  clearTimeout(reelTimer)
  ui.reel=null
  game=g
  Object.assign(ui,{tab:'home',plan:'train',newClues:false,imported:null,legacy:g.sim?.death?preferred(g.sim.route):null,route:g.sim?.route||'dao'})
  ui.saveOk=save(g)
  dismiss()
  render()
  window.scrollTo(0,0)
  chime('start')
}
function togglePref(k) {
  ui.prefs[k]=!ui.prefs[k]
  writePrefs(ui.prefs)
  render({preserve:true})
  if(ui.popup?.key==='settings')show('settings',null,true)
  if(k==='sound') {chime('year');message(ui.prefs.sound?'音效已开启':'音效已关闭')}
}
function refreshChoice(parent, selector, action) {
  parent.querySelectorAll(selector).forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.act===action)))
}
function choose(index) {
  const owner=game.sim||game
  const option=STORIES[owner.pending].options[index]
  if(option.fatal||power(owner.hero)<option.danger) show('confirm',index)
  else transact({type:'decide',index})
}
function downloadSave() {
  const url=URL.createObjectURL(new Blob([JSON.stringify(game)],{type:'application/json;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url
  a.download='一念万世-'+game.hero.name+'-'+game.hero.age+'岁-'+game.count+'世.json'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function applyFrame(e) {
  const hero=ui.reel.hero
  hero.age=e.age
  applyEffects(hero,e.fx||{})
}
function scheduleReel() {
  clearTimeout(reelTimer)
  const reel=ui.reel
  if(!reel||reel.paused||popup.open||reel.visible>=game.sim.log.length||document.hidden)return
  const current=game.sim.log[reel.visible-1]
  const duration=1300+Math.min(2100,current.text.length*42)
  reelTimer=setTimeout(()=>{
    if(!ui.reel||ui.reel!==reel||popup.open)return
    const next=game.sim.log[reel.visible++]
    applyFrame(next)
    render()
    animateChange('.reel .current')
    if(next.kind==='death')chime('death')
    else if(next.up||next.kind==='up')chime('year')
    scheduleReel()
  },duration/reel.speed)
}
document.addEventListener('visibilitychange',scheduleReel)
function invoke(fullAction) {
  const [a,id]=fullAction.split(':')
  switch(a) {
    case 'close': dismiss();break
    case 'tab':
      ui.tab=id
      if(id==='clues')ui.newClues=false
      render();animateChange('.page-content');chime();break
    case 'plan': ui.plan=id;refreshChoice(app,'.plan',fullAction);chime();break
    case 'year': transact({type:'year',plan:ui.plan});break
    case 'simulate': ui.legacy=null;show(a);chime();break
    case 'route': ui.route=id;refreshChoice(popup,'.route',fullAction);chime();break
    case 'begin':
    case 'quick': transact({type:'begin',route:ui.route,quick:a==='quick'});break
    case 'pause':
      ui.reel.paused=!ui.reel.paused
      render({preserve:true});scheduleReel();break
    case 'faster':
      ui.reel.speed=ui.reel.speed===4?1:ui.reel.speed*2
      render({preserve:true});scheduleReel();break
    case 'settle':
      clearTimeout(reelTimer);ui.reel=null;render();animateChange('.sheet');chime('death');break
    case 'manual': transact({type:'manual'},{quiet:true,stay:true});chime();break
    case 'skip': transact({type:'skip'});break
    case 'select': ui.legacy=id;render({preserve:true});chime();break
    case 'choose': choose(Number(id));break
    case 'risk': transact({type:'decide',index:Number(id)});break
    case 'inherit': transact({type:'inherit',category:ui.legacy});break
    case 'continue': transact({type:'continue'});break
    case 'ascendOk': transact({type:'ascend'});break
    case 'nameOk': transact({type:'rename',name:popup.querySelector('#name').value.trim()});break
    case 'buy':
    case 'use':
    case 'many': {
      const buying=a==='buy', lastRealm=realm(game.hero).name
      const n=a==='many'?game.hero.bag[id]:1
      if(a==='many') ui.popup={key:'bag'}
      transact(buying?{type:'buy',item:id}:{type:'use',item:id,all:a==='many'},{stay:true})
      const prefix=buying?'购得':'使用了'
      message(prefix+ITEMS[id].name+' × '+n+(lastRealm!==realm(game.hero).name?' · 突破至'+realm(game.hero).name:''))
      break
    }
    case 'pref': togglePref(id);break
    case 'sound': togglePref('sound');break
    case 'export': downloadSave();break
    case 'import': fileInput.value='';fileInput.click();break
    case 'loadOk': replaceGame(ui.imported);message('已载入存档');break
    case 'restart': ui.origin=game.hero.origin;ui.newName=game.hero.name;show(a);break
    case 'origin': ui.origin=id;refreshChoice(popup,'.origin',fullAction);chime();break
    case 'reset': replaceGame(newGame({name:popup.querySelector('#new-name').value.trim(),origin:ui.origin}));message('新的一世开始了');break
    default: show(a,id);chime()
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]')
  if(!b||b.disabled)return
  try {invoke(b.dataset.act)} catch (err) {message(err.message,true);console.error(err)}
})
popup.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
popup.addEventListener('click',e=>{
  if(e.target!==popup)return
  const rect=popup.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientY<rect.top||e.clientX>rect.right||e.clientY>rect.bottom)dismiss()
})
popup.addEventListener('keydown',e=>{
  if(!e.isComposing&&e.key==='Enter'&&e.target.id==='name'){e.preventDefault();try{invoke('nameOk')}catch(err){message(err.message,true)}}
})
fileInput.addEventListener('change',async ()=>{
  const file=fileInput.files[0]; if(!file) return
  try {
    if(file.size>6*1024*1024)throw new Error('存档不能大于 6 MB')
    ui.imported=parseSave(await file.text())
    show('load')
  } catch(err){message(err.message,true)}
})
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelector('.ambient').innerHTML=Array.from({length:14},(_,i)=>
    '<i style="--i:'+i+';left:'+((i*147+5)%45)+'%;top:'+((i*77)%60+38)+'%;animation-delay:-'+(i*0.76)+'s"></i>'
  ).join('')
}
render()
document.fonts.ready.then(setScroll)
window.addEventListener('resize',()=>{if(!popup.open)setScroll()})
