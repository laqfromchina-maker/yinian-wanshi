// Content is original. Simulation rewards use the same property names as yearly events.
export const REALMS = [
  { name:'凡人', xp:0, life:80 }, { name:'炼气', xp:60, life:100 },
  { name:'筑基', xp:240, life:130 }, { name:'金丹', xp:680, life:180 },
  { name:'元婴', xp:1550, life:230 }, { name:'化神', xp:3000, life:310 },
  { name:'炼虚', xp:5300, life:410 }, { name:'合体', xp:8850, life:550 },
  { name:'大乘', xp:14400, life:720 }, { name:'渡劫', xp:23100, life:960 },
  { name:'真仙', xp:36500, life:1200 },
]

export const SKILLS = {
  echo:{ name:'归潮剑诀', icon:7, unique:true, text:'失传的一式剑诀。学成后战力增加 4 点，可分开镜中的河水。' },
  sword:{ name:'御剑术', icon:7, text:'每级增加 2 点战力。以剑破阵、救人时也能派上用场。' },
  alchemy:{ name:'丹道', icon:8, text:'每级让每年修炼多得 1 点修为，服培元丹时多得 3 点修为。' },
  array:{ name:'阵法', icon:4, text:'每级增加 1 点战力。通晓阵理，可在大劫中另辟生路。' },
  trade:{ name:'经商术', icon:2, text:'每级让每年营商多得 2 枚灵石，也有助于结交商会。' }
}
export const ITEMS = {
  key:{ name:'铜鱼钥', icon:6, unique:true, rare:true, text:'从青溪枯井捞出的钥匙。入镜仗剑游历时，可打开井底剑庐。' },
  pill:{ name:'培元丹', icon:8, price:40, use:true, text:'服下后增进修为。境界越高，丹道越精，所得越多。' },
  page:{ name:'残剑谱', icon:7, price:80, use:true, text:'参悟古人剑意，御剑术熟练度增加 1 点。' },
  map:{ name:'河洛图', icon:4, price:85, use:true, text:'推演水脉，阵法熟练度增加 1 点。' },
  herb:{ name:'九叶芝', icon:0, price:60, use:true, text:'延长此身寿元 5 年，也能在药谷救人。' },
  ward:{ name:'替身符', icon:5, price:150, text:'遭遇致命劫难时自动消耗一张，替你挡下一劫。无法抵消寿终或碎镜。' },
  jade:{ name:'聚灵玉', icon:0, price:180, unique:true, text:'随身生效。每年修炼额外获得 8 点修为，镜中依然有效。' },
  blade:{ name:'照夜剑', icon:7, price:225, unique:true, text:'随身生效。战力增加 5，可用于斩断拦江索。' },
  seal:{ name:'云商印', icon:3, price:160, unique:true, text:'随身生效。每年营商额外获得 15 枚灵石。' }
}
export const ORIGINS = {
  brook:{ name:'山村遗孤', talent:'天生灵觉', icon:1, text:'对山川灵气格外敏感，每年修炼多得 4 点修为。', effect:{}, intro:'你出生在青溪村。那夜江水静了半刻，像是整条河都在听你哭。' },
  sword:{ name:'剑客之后', talent:'剑心初醒', icon:7, text:'继承一式家传剑法，起始御剑术 2 级。', effect:{sword:3}, intro:'你生在渡口的剑庐。家传剑谱的末页，只画了一道指向天际的水痕。' },
  shop:{ name:'商行少东', talent:'生财有道', icon:3, text:'家中留有余财，起始额外获得 80 枚灵石，经商术 1 级。', effect:{stones:80,trade:1}, intro:'你出生在常年往来两岸的货船上。父亲把你的名字写在了第一本账簿里。' },
  herb:{ name:'药庐学徒', talent:'草木知心', icon:8, text:'起始丹道 2 级，行囊中另有两枚培元丹。', effect:{alchemy:3,pill:2}, intro:'你在青溪村的药庐降生。窗前那株枯了十年的兰草，当夜开了三朵花。' }
}
export const ROUTES = {
  dao:{ name:'潜心问道', focus:'境界', icon:0, skill:'alchemy', text:'入深山，求长生。修为增长最快。', start:'你拜别乡邻，沿溪向上，在一座废弃道观里点起了第一盏灯。' },
  sword:{ name:'仗剑游历', focus:'技能', icon:7, skill:'sword', text:'走四方，访名师。更易习得各门技艺。', start:'你以一柄木剑作行囊，打算沿途向每个佩剑的人讨一招。' },
  trade:{ name:'经商寻宝', focus:'物品', icon:3, skill:'trade', text:'涉仙市，访遗珍。积累灵石与宝物。', start:'你把三条水路画在袖里，搭上了去往仙市的第一班船。' }
}
export const TRAITS = {
  spring:{ name:'灵泉之体', text:'每年多得 5 点修为。' },
  wind:{ name:'风行千里', text:'战力临时增加 6 点。' },
  twin:{ name:'双星照命', text:'镜中首次遭遇死劫，可免于一死。' },
  pupil:{ name:'过目不忘', text:'每逢研习本行技艺，额外增加 1 点熟练度。' },
  lucky:{ name:'金玉满堂', text:'每年多得 7 枚灵石。' },
  gather:{ name:'洞察奇珍', text:'入镜即拾得一件宝物，每隔六年还会寻得一件。' },
  ember:{ name:'丹心如焰', text:'入镜即获得 3 点丹道熟练度，得一枚培元丹。' },
  moon:{ name:'月下悟剑', text:'入镜即获得 3 点御剑术熟练度，得一本残剑谱。' },
  paper:{ name:'河图天授', text:'入镜即获得 3 点阵法熟练度，得一卷河洛图。' },
}
export const CATEGORIES = {
  goods:{ name:'物品', icon:3, text:'带回新增灵石与物品' },
  skill:{ name:'技能', icon:4, text:'保留此生新学的技艺' },
  realm:{ name:'境界', icon:5, text:'保留境界与全部修为' }
}
export const ACTIONS = {
  train:{ name:'闭关修炼', icon:0 },
  roam:{ name:'游历山河', icon:1 },
  trade:{ name:'坊市营商', icon:2 },
}

// Skill counters store practice, not levels. Level n takes 1+2+...+n points.
export const grade = points => Math.floor((Math.sqrt(1+8*points)-1)/2)
export const skillLevel = (h,k) => grade(h.skills[k])
export const neededPoints = rank => rank*(rank+1)/2
export const tier = hero => REALMS.findLastIndex(r => r.xp <= hero.xp)
export const realm = hero => REALMS[tier(hero)]
export const life = hero => realm(hero).life + hero.longevity
export const power = h => tier(h)*5 + skillLevel(h,'sword')*2 + skillLevel(h,'array') + (h.bag.blade ? 5 : 0) + (h.trait === 'wind' ? 6 : 0) + (h.skills.echo ? 4 : 0)
export const practice = h => 12 + tier(h)*3 + skillLevel(h,'alchemy') + (h.bag.jade ? 8 : 0) + (h.origin==='brook' ? 4 : 0)
export const business = h => 20 + skillLevel(h,'trade')*2 + (h.bag.seal ? 15 : 0)
export const pillPower = h => 25 + tier(h)*12 + skillLevel(h,'alchemy')*3
export const strength = (h, min) => power(h) >= min
export const nextRealm = h => REALMS[tier(h)+1]

export const STAT_NAMES = {
  xp:'修为', stones:'灵石', merit:'人望', longevity:'寿元',
  ...Object.fromEntries(Object.entries(SKILLS).map(([k,s])=>[k,s.name])),
  ...Object.fromEntries(Object.entries(ITEMS).map(([k,i])=>[k,i.name])),
}
