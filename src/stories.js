import { power, tier, skillLevel, REALMS } from './data.js'

// A prophecy belongs to a dated crisis. Only a *completed* future teaches it.
// Requirements are evaluated again on the live character after every return.
const need = (label, test) => ({ label, test })
const silver = amount => need('灵石 ≥ ' + amount, h => h.stones >= amount)
const might = value => need('战力 ≥ ' + value, h => power(h) >= value)
const level = (index, text) => need(text + '及以上', h => tier(h) >= index)
const skill = (key, n, text) => need(text + ' ≥ ' + n + ' 级', h => skillLevel(h,key) >= n)

export const FATES = [
  { id:'flood', age:18, title:'赤水夜渡', icon:1,
    text:'雨下了七天，江里的鱼开始往屋檐上跳。渡船只剩一个空位，老船夫却把桨递给了你。',
    clue:'第三声闷雷后，水会从东面漫过来。提前敲响西坡的旧钟，全村都来得及撤走。',
    options:[
      { label:'上西坡，抢在雷响前鸣钟', oracle:true, effect:{merit:2,map:1}, flag:'bell', result:'最后一户人刚爬上山坡，整座村庄就沉入水底。船夫把祖传的河洛图交给了你。' },
      { label:'挥剑斩断拦江索', need:might(5), effect:{merit:1,sword:1}, flag:'bell', result:'铁索应声而断，困在回水湾里的十几艘船一齐冲出了险滩。' },
      { label:'撑船接人，往返到天亮', effect:{xp:25,merit:1}, result:'你救起了最后一船人。天亮时，船底传来三声钟鸣，像是从水下传来。' },
      { label:'跟着商船暂避风雨', effect:{stones:45,trade:1}, result:'你护送货船靠岸，掌柜付了双倍工钱。回望故乡，只剩西坡一口钟浮在云上。' }
    ] },
  { id:'gate', age:21, title:'无字山门', icon:7,
    text:'栖云观开山收徒。石阶前没有守门人，只有一块无字碑。来求仙的少年已在门外跪了三天。',
    clue:'山门向下开。倒看水中碑影，石阶下藏着守水人留下的阵图。',
    options:[
      { label:'俯身读水，叩开地宫', oracle:true, effect:{array:2,xp:55}, flag:'river', result:'你在倒影中走下石阶，得见第一座镇河阵。石壁上刻着你故乡的名字。' },
      { label:'以剑气在石碑上写自己的名字', need:skill('sword',2,'御剑术'), effect:{sword:2,xp:55}, result:'碑上现出一道旧剑痕，正好续上你的最后一笔。有人在山中笑着叫了声师弟。' },
      { label:'为山门捐一炉香火', need:silver(65), effect:{stones:-65,xp:95,alchemy:1}, result:'观主从炉底抽出一本心法，笑说这本经书总算等到了肯添香的人。' },
      { label:'替山下茶寮挑水', effect:{xp:32,stones:18}, result:'你挑了三个月水，挑到最后，扁担两头各挂一轮明月。' }
    ] },
  { id:'heron', age:24, title:'白鹿误入药谷', icon:8,
    text:'一头白鹿衔着血衣跪在路心。山谷里的瘴气正往下沉，雾中隐隐传来求救声。',
    clue:'白鹿对自己的倒影毫无反应。用镜子反照鹿角，瘴气里便会出现一条干燥的石路。',
    options:[
      { label:'借古镜寻找石路', oracle:true, effect:{alchemy:2,herb:1,merit:1}, flag:'doctor', result:'你救出采药人。她说自己叫阿芷，以后若有用得着她的地方，尽管点一炉艾草。' },
      { label:'用九叶芝解毒', need:need('持有九叶芝',h=>h.bag.herb>0), effect:{herb:-1,merit:2,pill:3}, flag:'doctor', result:'你把药草揉进水里。醒来的姑娘姓陆，渡口那间药铺因你又开了张。' },
      { label:'屏息入谷，背人出山', danger:9, death:'瘴气入肺，你在离谷口三步的地方倒下。', effect:{xp:90,merit:2}, flag:'doctor', result:'你闭住周身气穴，背起采药人一口气走出三十里。此后每逢春分，窗下便多一枝药草。' },
      { label:'去镇上搬救兵', effect:{stones:28,alchemy:1}, result:'药铺沿山撒下雄黄。雾散时，谷底只剩一件绣着白鹿的旧衣。' }
    ] },
  { id:'fair', age:28, title:'水下灯市', icon:3,
    text:'江上忽然升起千万盏灯，水底的青溪村竟又开了集。一个湿漉漉的孩子问你，可愿拿十年光阴换他的船？',
    clue:'灯市的船家只收旧铜钱。捞起井中那枚刻有鱼鳞的铜钱，能换一艘不沉之舟。',
    options:[
      { label:'去老井打捞鱼鳞钱', oracle:true, effect:{trade:2,stones:108}, flag:'boat', result:'小船折作一枚铜钱，落在掌心。船家说，末日那天，只要有一个人肯掌舵就行。' },
      { label:'请当年的乡亲来辨认孩子', need:need('在洪水中守住渡口',h=>h.flags.includes('bell')), effect:{merit:2,ward:1}, flag:'boat', result:'老船夫一声小满，孩子就哭了。那艘船从此停在你家门前，风吹雨打也不朽。' },
      { label:'买下所有河灯，放它们回家', need:silver(100), effect:{stones:-100,xp:155,merit:2}, result:'灯火散去时，你听见了一个村子的人向你道晚安。' },
      { label:'在岸上替人写祈愿笺', effect:{stones:76,array:1}, result:'你写下许多团圆。最后一张，笔尖落下却是一幅倒悬的江河图。' }
    ] },
  { id:'tide', age:32, title:'问剑断潮台', icon:7,
    text:'断潮台上，守河人的长剑裂成了两半。台下的江水正一寸寸往天上流去。你要接下这柄断剑吗？',
    clue:'断剑本是一柄阵钥。将剑首与剑尾分别放在震、坤两位，就能唤醒旧日的河阵。',
    options:[
      { label:'分置断剑，重启河阵', oracle:true, effect:{array:2,xp:130}, flag:'river', result:'两岸灯火连成一线。水面第一次映出天河尽头的那面巨大古镜。' },
      { label:'独上断潮台，以剑封江', danger:24, death:'你没能接住倒涌的江潮，断剑与衣冠一同沉入河心。', effect:{sword:3,merit:2,xp:175}, result:'剑断两截，剑意却未断。一剑落下，逆流的江水停了整整三年。' },
      { label:'以阵法护住沿岸渔船', need:skill('array',3,'阵法'), effect:{merit:2,stones:130}, result:'百船安稳靠岸。人们不知你的名号，便在船头各挂了一面小小的镜子。' },
      { label:'接应逃难的船民', effect:{merit:1,trade:1,stones:40}, result:'你将断剑裹好交还守河人，转身帮船民在高处搭起临时的家。' }
    ] },
  { id:'guest', age:37, title:'来客与故人', icon:6,
    text:'一个白发人敲开房门，伸手来取你的古镜。他叫出了你儿时的小名，连手心的疤也与你一般无二。',
    clue:'来客是没有回到本世的一个你。问他十六岁那年偷藏的那封信，就能让他放下执念。',
    options:[
      { label:'问他信还在不在', oracle:true, effect:{xp:260,ward:1}, result:'信从他手中飘下，只写了四个字，记得回家。抬起头，门外只剩一片雪。' },
      { label:'点起艾草，请旧友相助', need:need('曾救下药谷医者',h=>h.flags.includes('doctor')), effect:{alchemy:3,merit:2,pill:3}, result:'白鹿自雪中走来。阿芷熬了一锅醒梦汤，三个人说了整夜从来没有发生过的往事。' },
      { label:'闭门十日，与他论道', need:level(4,'元婴'), effect:{xp:300,array:2}, result:'你们交换了彼此求而不得的半生。他出门时，满头白发已经变黑。' },
      { label:'分他半盏热茶', effect:{merit:1,xp:80}, result:'他喝完茶便走了。你收拾杯盏，却只找到一只茶杯。' }
    ] },
  { id:'final', age:42, title:'天河倾覆', icon:6,
    text:'天顶的明镜终于裂开，无数可能的人生将随天河一同坠落。你认出了十六岁那晚，镜中那双望向自己的眼睛。',
    clue:'让水流回镜中，需要凡间千灯引路。集齐 8 点人望并将阵法练到 7 级，就能布下归乡阵。',
    options:[
      { label:'点亮千灯，布归乡阵', oracle:true, need:need('人望 ≥ 8，阵法 ≥ 7 级',h=>h.merit>=8&&skillLevel(h,'array')>=7), ending:'lights', effect:{merit:3,xp:380}, result:'千家万户为你点灯，照出一条回家的路。天河循灯而返。青溪村的钟声，隔了二十四年又响了一次。' },
      { label:'一剑开天，斩断天河', need:might(58), ending:'sky', effect:{sword:4,xp:400}, result:'你以倒影为剑，从水面斩到天边。江河从此只往东流，世间却多了两个月亮。' },
      { label:'购万船，载众生离岸', need:need('灵石 ≥ 5000，或有不沉舟且灵石 ≥ 2500',h=>h.stones>=5000||(h.flags.includes('boat')&&h.stones>=2500)), ending:'fleet', effect:h=>({stones:h.flags.includes('boat')?-2500:-5000,merit:5}), result:'你散尽半生积蓄，买下两岸能浮起的一切。多年以后，孩子们仍把这座水上新城叫作青溪。' },
      { label:'用铜鱼钥打开镜门，接回诸身', need:need('铜鱼钥、归潮剑诀、化神及以上',h=>!!(h.bag.key&&h.skills.echo&&tier(h)>=5)), ending:'echoes', effect:{xp:550,merit:3}, result:'镜门终于向两边打开。白发的你、年少的你、未能逃离雪岭的你，一齐伸手拉住天河。这一次，没有任何人被留在镜中。' },
      { label:'碎镜挡洪，以此生换万家', fatal:true, ending:'sacrifice', death:'你撞碎古镜，自己也在万千倒影间散去。第二天清晨，青溪村的小孩在岸边拾到了一枚温热的镜片。' }
    ] }
]

export const ENDINGS = {
  echoes:{ name:'万我归舟', text:'青溪村多了许多同名的渡船。每年生辰，船家们都会聚在一起，说一说各自后来的人生。' },
  lights:{ name:'人间万盏灯', text:'你在桥边开了一间茶馆。过路人总能在茶碗里，看见最想见的人。' },
  sky:{ name:'剑开天门', text:'门后是诸天，身后是故土。这一次，无论去哪边，都由你自己决定。' },
  fleet:{ name:'一叶渡苍生', text:'天下人以为你做了最亏本的买卖。你看着两岸的灯火，觉得这笔买卖很值。' },
  sacrifice:{ name:'碎镜留春', text:'你没能走出的未来，成了千万人平平安安度过的明天。' },
  fallen:{ name:'山河入梦', text:'这一次，镜面没有再起涟漪。风从渡口吹来，替你合上了命簿。' },
  old:{ name:'岁满而归', text:'山川仍在，旧人已远。你在熟悉的渡口合上双眼，做完了此生最后一个梦。' },
  ascend:{ name:'一念万世', text:'天门之外没有尽头。你把古镜留在了青溪村的渡口，转身走进万顷星河。' }
}

// Side stories can occur on either timeline. Repetition is delayed by a per-life deck.
export const CROSSROADS = [
  { id:'master', title:'卖剑的老人', icon:7, text:'桥边有人摆摊卖剑，摊上只有一枝新折的柳条。老人说，要不要试一试？',
    options:[
      { label:'折枝与他对拆三招', effect:{sword:1,xp:16}, result:'第三招落空，你才发现自己连人带影都已站在河的对岸。' },
      { label:'买下这枝柳条', need:silver(20), effect:{stones:-20,page:1,xp:40}, result:'柳枝插进瓶中，隔日生出一片薄叶。叶脉里藏着一部剑谱。' },
      { label:'借他的摊位卖茶', effect:{trade:1,stones:22}, result:'看热闹的人围了三圈。你们分完茶钱，老人认真地向你请教起了买卖。' }
    ] },
  { id:'pot', title:'药炉失火', icon:8, text:'邻居家的丹炉冒出紫烟。小徒弟抓着一把扇子急得直哭，师父偏在这时出门访友。',
    options:[
      { label:'压火，等最后一刻揭炉', effect:{alchemy:1,pill:1}, result:'火里蹦出一颗丹，落在你的掌心。小徒弟说，师父每回也都这样。' },
      { label:'疏散来买药的街坊', effect:{merit:1,stones:26}, result:'你将街坊一个个送出门。傍晚回家，门口堆满了新鲜瓜果和谢礼。' },
      { label:'推演风向，借阵化火', need:skill('array',1,'阵法'), effect:{array:1,pill:2}, result:'炉火沿你画的八卦图转了一圈。等药师回来，丹已凉得正好入口。' }
    ] },
  { id:'shrine', title:'纸上的小庙', icon:4, text:'雨夜投宿，你不慎踩进了一幅山水画。小庙的窗子透着光，画外有人正要卷轴。',
    options:[
      { label:'沿着墨线推算画眼', effect:{array:1,xp:20}, result:'你从画角一枚残印中钻出来。画中庙前，从此多了几行泥脚印。' },
      { label:'去庙里躲一夜雨', effect:{xp:40}, result:'檐下听雨一晌，似是过了十年。醒来时，你已能分辨天地间最细的灵气。' },
      { label:'试着带出画里的宝匣', danger:12, effect:{ward:1,stones:90}, death:'画轴合上。从此每逢大雨，画中便多出一个叩窗求救的身影。', result:'你抢在卷轴合拢前抱出了宝匣。里面的灵石还沾着未干的墨。' }
    ] },
  { id:'caravan', title:'缺一位押镖人', icon:3, text:'一支骡队停在老槐树下，车上没有货，只有十几只会说人话的木箱。',
    options:[
      { label:'随队过山，按里程收钱', effect:{trade:1,stones:40}, result:'木箱一路教你如何讨价还价。到了目的地，你拿到了约定两倍的酬金。' },
      { label:'和木箱里的声音聊一晚', effect:{array:1,map:1}, result:'原来有人把乡音存在箱中运往塞外。领队把刻录声音的阵图赠给了你。' }
    ] },
  { id:'sick', title:'旧疾', icon:8, text:'渡口的老艄公病倒，挂出木牌求药。药钱恰好与明日进山的盘缠一样多。',
    options:[
      { label:'替他把药钱付清', need:silver(25), effect:{stones:-25,merit:2,herb:1}, result:'艄公病好后，带你去了一处只有枯水期才看得见的药田。' },
      { label:'上山替他寻药', effect:{alchemy:1,merit:1}, result:'你走遍朝阳面的坡地，终于在鞋底发现了那株沾上泥的药草。' },
      { label:'替他摆渡一个月', effect:{stones:36,xp:18}, result:'从早到晚听水声，你的呼吸渐渐与江潮合拍。' }
    ] },
  { id:'letters', title:'寄往明天的信', icon:4, text:'驿站的伙计交来一封以你笔迹写成的信。信封上叮嘱，要到明年才许拆开。',
    options:[
      { label:'拆开看看', effect:{xp:52}, result:'信上写着，慢些走。你在原地坐了一晚，果真等到一场百年难见的灵雨。' },
      { label:'托伙计寄给十六岁的自己', effect:{array:1,merit:1}, result:'伙计郑重地点点头。你忽然想起十六岁那年，自己确实收到过一只空信封。' }
    ] },
  { id:'forge', title:'铸剑铺的月光', icon:7, text:'铁匠正拿空水缸接月光。他说打铁还缺最后一味材料，愿用压箱底的宝贝换。',
    options:[
      { label:'帮他打铁到天明', effect:{sword:1,stones:30}, result:'第一缕晨光落下时，你识出了金铁回声中藏着的剑招。' },
      { label:'以剑谱换一柄好剑', need:need('持有残剑谱且未得照夜剑',h=>h.bag.page>0&&!h.bag.blade), effect:{page:-1,blade:1}, result:'月色落进剑鞘，映出照夜二字。铁匠总算打出了自己满意的一剑。' },
      { label:'把水里的月亮卖给他', effect:{trade:1,stones:32}, result:'两人各舀了半瓢月光，成交。后来铁匠逢人便说你是个做生意的好手。' }
    ] },
  { id:'plum', title:'白梅棋局', icon:1, text:'漫山白梅压着一盘残棋。树上的灰雀催促着你，说轮到你落子了。',
    options:[
      { label:'依着山势落子', effect:{array:1,xp:26}, result:'棋盘轻轻一震。你抬头看去，远处山峰仿佛也向东挪了一寸。' },
      { label:'把梅子摘来入药', effect:{alchemy:1,pill:1}, result:'灰雀啄走了半枚丹药，第二天用清亮的人声向你道谢。' }
    ] },
  { id:'apprentice', title:'门前的小剑客', icon:7, text:'有个孩子拿着扫帚，天天在门口模仿你练功。今日他终于有勇气来问第一招的名字。',
    options:[
      { label:'收他为徒', need:skill('sword',1,'御剑术'), effect:{sword:2,merit:1}, result:'教人时才知道当年的剑法错了一处。师徒二人对着改好的剑谱相视而笑。' },
      { label:'与他一道去学堂识字', effect:{xp:30,merit:1}, result:'听见先生讲到大道至简，你想起了那柄秃了头的扫帚。' }
    ] },
  { id:'pearl', title:'鲤鱼还珠', icon:5, text:'河里跃出一条金背鲤，朝你吐出两颗珠子。一颗温热如火，一颗凉似月色，只许挑一颗。',
    options:[
      { label:'取温热的火珠', effect:{xp:55}, result:'珠子入手即化，暖意沿着经脉慢慢走完一个周天。' },
      { label:'取清凉的月珠', effect:{herb:1,stones:25}, result:'你把月珠埋在窗下。半个月后，泥土里拱出一株九叶芝。' },
      { label:'两颗都替它放回江里', effect:{merit:1,ward:1}, result:'两颗珠子在水中化作游鱼，一片金鳞留在你手里，恰好能护住心口。' }
    ] },
  { id:'rain', title:'雨师的小生意', icon:2, text:'自称雨师的少年挑来两桶乌云。他下错了一场雨，想请你替他善后。',
    options:[
      { label:'买云灌田', need:silver(30), effect:{stones:-30,merit:2,alchemy:1}, result:'乌云在十亩干田上连下三天。新长出的灵谷，连雨师都没见过。' },
      { label:'替他开一家卖雨的铺子', effect:{trade:1,stones:45}, result:'来买雨的人排起长队，第一位客人想听一整晚雨打芭蕉。' }
    ] },
  { id:'cave', title:'枯井藏星', icon:5, text:'你在枯井中看见了一片陌生的星空。有一颗星正沿着井壁缓缓上升。',
    options:[
      { label:'记下星轨', effect:{array:1,xp:22}, result:'井边守了四十九夜，你在纸上画出了一条能让灵力回流的曲线。' },
      { label:'入井取星', danger:17, effect:{xp:135,stones:60}, death:'井底比星空更远。等你意识到自己在下坠，井口已经消失。', result:'星辰入手，原是一粒砂。你握紧它，听到了大海的声音。' }
    ] },
  { id:'market', title:'一枚假灵石', icon:2, text:'坊市里流行起一种木头做的灵石。假得如此坦荡，大家反倒争着买。',
    options:[
      { label:'请教做木钱的手艺', effect:{trade:1,array:1}, result:'木头中刻着一套细小的聚灵阵。你明白了大家究竟在买什么。' },
      { label:'去林中寻找原材料', effect:{stones:48,xp:18}, result:'你只捡落枝。山林没有因此少一棵树，却多了一条人来人往的小路。' }
    ] },
  { id:'painting', title:'画师要借一笔', icon:4, text:'镇口的画师拦住你，说他画尽天下山水，唯独缺一笔活气。你愿意留下些什么？',
    options:[
      { label:'以剑划开云层', effect:{sword:1,xp:28}, result:'纸上霎时落了一场好雨。画师连忙把小人们引到檐下。' },
      { label:'在画中添一爿药铺', effect:{alchemy:1,merit:1}, result:'你添了个小小的药字，画纸上便悠悠飘出一缕药香。' }
    ] },
  { id:'tortoise', title:'驮碑的老龟', icon:1, text:'浅滩上趴着一头老龟。它驮了两百年的石碑如今字迹全无，想请你写一段新的碑文。',
    options:[
      { label:'刻下两岸失踪者的名字', effect:{merit:2}, result:'沿江的百姓从此每年都来浅滩放灯。老龟总是准时浮出水面。' },
      { label:'用丹砂描回旧字', effect:{alchemy:1,xp:48}, result:'石碑慢慢浮出一句很短的口诀。你默念两次，内息通畅了许多。' }
    ] }
]

// A puzzle deliberately spanning three separate simulations. The ordinary
// inventory, skills and realm are the only persistent keys, no secret flag.
export const MIRROR_TALES = [
  { id:'bronzeKey', route:'trade', title:'铜鱼出井', icon:6,
    text:'有人悬赏打捞青溪枯井里的一尾铜鱼。鱼腹刻着你的生辰，鱼鳍展开，竟像一把钥匙。买主把一匣灵石推到了你面前。',
    hint:'在镜中经商寻宝，留意青溪枯井里的铜鱼。若想带它回家，记得继承物品。',
    options:[
      { label:'留下铜鱼，自己去找锁', prefer:true, effect:{key:1}, result:'铜鱼贴在掌心微微发热。井下传来一声剑鸣，仿佛在等一个带剑的人。' },
      { label:'把铜鱼卖给买主', effect:{stones:180,trade:1}, result:'你收下灵石。入夜后，那人背着一柄长剑，沿井壁爬进了水里。' },
      { label:'拓下鱼鳞间的纹路', effect:{array:2,xp:40}, result:'纹路是一幅倒过来的江河图，河床尽头画着一扇窄门。铜鱼仍被买主带走了。' }
    ] },
  { id:'waterGate', route:'sword', title:'井底剑庐', icon:7,
    text:'你携铜鱼钥仗剑入井。石门一开，满屋水珠悬在半空。一个和你长得一样的剑客，正把同一剑挥到第一万遍。',
    hint:'仗剑游历时，铜鱼钥能打开井底的剑庐。学会那一剑，再继承技能。',
    options:[
      { label:'陪他练到水珠落下', prefer:true, effect:{echo:1,sword:2}, result:'第一万零一剑，水往两边分去。剑客松了口气，说这招归潮剑诀，终于有人能带走了。' },
      { label:'取走架上的灵材', effect:{page:3,stones:170}, result:'你背着灵材回到岸上。身后井中，仍传来一声声不知疲倦的剑鸣。' }
    ] },
  { id:'springEye', route:'dao', title:'一水照千身', icon:0,
    text:'你以归潮剑诀分开井水，露出无数面古镜。每一面都映着一个苦修至死的自己。千万双手同时伸向你，问你愿不愿替他们走下去。',
    hint:'带着钥匙与归潮剑诀潜心问道，在井下接过旧日修为。继承境界后，试着用化神之力照见天河。',
    options:[
      { label:'接过诸身未竟的修行', prefer:true, effect:h=>({xp:Math.max(200,REALMS[5].xp-h.xp)}), result:'无数个你在同一刻闭目。你再睁眼，整条河从源头到入海口都在掌中。若能把这身境界带回人间，或许还有别的结局。' },
      { label:'请他们把所学写在井壁上', effect:{array:4,alchemy:4}, result:'井壁写满了人间早已失传的方子。你抄到灯灭，字迹才一点点化入水中。' }
    ] }
]
export function questFor(h) {
  if (!h.bag.key) return MIRROR_TALES[0]
  if (!h.skills.echo) return MIRROR_TALES[1]
  if (tier(h)<5) return MIRROR_TALES[2]
  return null
}


export const STORIES = Object.fromEntries([...FATES,...CROSSROADS,...MIRROR_TALES].map(s=>[s.id,s]))
export const dateStory = age => FATES.find(f=>f.age===age)

// Same event/branch mechanism for the quiet years between choices.
export const ANECDOTES = [
  { id:'dawn', text:'破晓时分，你对着第一缕霞光吐纳。', effect:{xp:6}, weight:2,
    branch:[{condition:h=>skillLevel(h,'alchemy')>1,event:{text:'依丹经运气，又多走了一个周天。',effect:{xp:8}}}] },
  { id:'letter', text:'替村口的老人读了一封千里外的家书。临行时，他把一把零钱塞到你手里。', effect:{stones:9} },
  { id:'ink', text:'一本被虫蛀空的道经，透过阳光反而显出了字迹。', effect:{xp:11} },
  { id:'bridge', text:'河上的石桥年久失修，你带着乡邻重铺了桥面。', effect:{merit:1}, weight:0.45 },
  { id:'stove', text:'旧炉里落进一颗野果，扑鼻的药香惊醒了你。', effect:{pill:1}, weight:0.55 },
  { id:'coin', text:'井底一阵微光，你用水桶捞上一小袋灵石。', effect:{stones:16} },
  { id:'cloud', text:'山雨封路，你在松树下听了七日云涛。', effect:{xp:8}, weight:2 },
  { id:'mentor', text:'与一位独臂剑客同路，学会了如何收剑。', effect:{sword:1}, weight:0.5 },
  { id:'deer', text:'白鹿引你绕去谷底，岩缝里生着一株九叶芝。', effect:{herb:1}, weight:0.35, include:h=>h.age>20 },
  { id:'lantern', text:'沿河摆下七盏水灯，灯影恰好连成一座阵图。', effect:{array:1}, weight:0.5 },
  { id:'flea', text:'集上替人鉴出一件仿品，摊主请你留下来帮忙掌眼。', effect:{stones:12}, weight:2,
    branch:[{condition:h=>skillLevel(h,'trade')>1,event:{text:'你还替他盘活了几笔旧账。',effect:{stones:15}}}] },
  { id:'herbs', text:'你在药庐守了一季火，渐渐能靠气味分辨药性。', effect:{alchemy:1}, weight:0.5 },
  { id:'bell', text:'西坡的老钟又响了一次。乡亲们给你捎来冬衣和一枚丹药。', effect:{pill:1}, include:h=>h.flags.includes('bell'), weight:2 },
  { id:'reed', text:'阿芷把今年新晒的草药分了一半给你。', effect:{alchemy:1}, include:h=>h.flags.includes('doctor') },
  { id:'oar', text:'系在门前的旧船，雨后多出一袋无主的灵石。', effect:{stones:32}, include:h=>h.flags.includes('boat') },
  { id:'thunder', text:'山巅观雷，你从第一道闪电里看见了破境的路。', effect:{xp:30}, include:h=>tier(h)>=3 },
  { id:'stream', text:'你把运气的诀窍教给山下的挑水人。他送你一坛窖藏多年的灵酿。', effect:{xp:17}, exclude:h=>tier(h)<1 },
  { id:'way', text:'有人从千里之外赶来求你指点，你在答疑间也自有领会。', effect:{xp:50}, include:h=>tier(h)>=5 }
]

export const QUIET = {
  train:['晨起练气，暮听松涛。','你在山中闭关，洞外藤蔓又长了一尺。','你把心法从头抄了一遍，仍觉得第一句最难。','春去秋来，一炷香恰好燃尽。','你在溪边入定，落叶停在膝头也未曾惊动。','夜里观星，白日调息。窗前的石榴又熟了。'],
  roam:['你借一叶小舟，沿江寻访仙踪。','你往北走了三百里，第一次看见雪中的渡口。','你替人捎信上山，也顺道听了几桩奇闻。','你从古道出发，循着旧地图走过数座村镇。','你与一队行脚商结伴，借篝火烤干了半个月的雨。','你趁夜渡江，天明时已到了山的另一面。'],
  trade:['你在坊市支起小摊，收售往来的灵材。','这一年水路畅通，南来的货品格外好卖。','你接下几笔药材生意，账本写到了最后一页。','你把闲置的仓房租给远道而来的行商。','你沿河跑了两趟货，赶在封冻前结清了账。','你在早市收货，黄昏时分才回到家中。']
}

export const PERILS = [
  { title:'雪岭剑劫', death:'雪岭深处，七柄无主的剑同时出鞘。最后一柄从雪下飞来，你没能避开。', win:'你听出了剑藏在雪下的颤音，全身而退。', gift:{sword:1} },
  { title:'丹炉惊变', death:'炉中火色忽然转青。你推开身边的学徒，却没来得及走出药庐。', win:'你隔空封住丹炉，青火凝成一枚温热的药丸。', gift:{pill:1} },
  { title:'渡口迷阵', death:'回家的渡口一连出现了九次。第十次时，摆渡人接过你的灯，吹灭了它。', win:'你将灯火排成反阵，终于看到真正的渡口。', gift:{array:1} },
  { title:'海市归墟', death:'海市退去，脚下的石板忽然化作浪花。深水之中，再也没有亮起第二盏灯。', win:'你踩着最后一块石板起身，把几名货郎带回岸上。', gift:{stones:60} },
  { title:'月蚀心魔', death:'月蚀之夜，镜中走出一个比你更年轻的自己。天亮后，世间只剩一个倒影。', win:'你将旧日遗憾一一说破，镜中人点头离去。', gift:{xp:55} },
  { title:'山腹龙吟', death:'地脉翻身，整座山合拢在你身后。药篓顺着暗河漂出，再没人见过你。', win:'你顺着地脉起伏的间隙脱困，带回一株千年灵芝。', gift:{herb:1} },
  { title:'无名雷劫', death:'最后一道劫雷无声落下。山巅那棵焦黑的古松，到第二年又发了芽。', win:'最后一道雷光从指尖穿过，竟留下一缕纯粹的灵气。', gift:{xp:75} }
]
