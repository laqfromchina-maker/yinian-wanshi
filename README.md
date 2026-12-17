<div align="center">

# 一念万世

**修仙人生模拟器 · 每年攒一次机会，在古镜中活完另一生。**

[下载离线版](https://github.com/laqfromchina-maker/yinian-wanshi/releases/latest) · [玩法与设计](docs/玩法与设计.md) · [开发指南](docs/开发指南.md) · [MIT 许可](LICENSE) · [English](README.en.md)

</div>

![一念万世的桌面界面。左侧显示人物和行囊，右侧为本世年谱、三种行止与模拟入口。](docs/images/desktop.webp)

十六岁生辰夜，镜中映出白发苍苍的你。老人说，借我一念光阴，还你一生所得。

十八岁那年，洪水漫进青溪村。渡船只剩一个空位，老船夫却把桨递给了你。你还有三次机会，够活三辈子。等你回来，船依然停在岸边。

## 开始游玩

**[下载 v1.0.0 单文件 HTML](https://github.com/laqfromchina-maker/yinian-wanshi/releases/download/v1.0.0/yinian-wanshi-v1.0.0.html)**，保存到本机，用现代浏览器打开。也可以[下载离线 ZIP](https://github.com/laqfromchina-maker/yinian-wanshi/releases/download/v1.0.0/yinian-wanshi-v1.0.0.zip)，解压后打开 `index.html`。游戏为简体中文，支持桌面和手机竖屏。无需注册、联网或配置密钥。

第一次玩，试试连续点两次「度过一年」。等洪水来了，先看看哪个选项还锁着，再点「开启模拟」。选一个方向，活完一生，继承一类收获。回到原来的渡口，看看你现在能做什么。

## 一年，一世，一次取舍

- **本世**　十六岁得镜时有一次机会。闭关、游历或营商，每过一年再得一次。机会会累积，同一年可以连续入镜。
- **镜中**　带着此时的修为、行囊和眼前的难题出发。潜心问道、仗剑游历、经商寻宝各有侧重，还会随机配上一种临时命格。
- **抉择**　默认可亲自决定前三个岔路，随后自动推演。开启「全程手动」能一路选到身故，随时也能一键推演至终。
- **归来**　主线时间停在入镜的那一刻。镜中身故后，从三类新增收获中选一类带回。见过的关键事件会记入天机簿，可能解锁本世的新选项。

| 继承 | 留在本世的收获 | 下一世可以怎么用 |
| --- | --- | --- |
| 物品 | 新增灵石、装备、丹药和奇珍 | 购入护身符，或带着一把旧钥匙重访枯井 |
| 技能 | 各门技艺新增的熟练度和习得的绝学 | 挥剑救人、布阵治水、改善炼丹收益 |
| 境界 | 全部新增修为，含尚未突破的进度 | 提前破境，延长寿元，提高战力 |

旧物不会复制，镜中花费也不会倒扣本世的积蓄。你能记住洪水从哪边来，但要真正救下乡亲，仍得在本世亲自敲钟。

## 手机上看一生

<p align="center">
  <img src="docs/images/home.webp" width="30%" alt="手机端的本世年谱">
  <img src="docs/images/choice.webp" width="30%" alt="赤水夜渡事件与全程手动选项">
  <img src="docs/images/inherit.webp" width="30%" alt="镜中身故后的三选一继承页">
</p>

四种出身、九种镜中命格、十一重境界和八种结局。你可以在「设置与存档 → 重新开始」中选择出身，也可以在本世点击人物姓名改名。四十二岁时，天河将倾。能平安渡过此劫的人，还可以留在人间继续修炼。

<details>
<summary>想追一条跨越三世的支线？（轻微剧透）</summary>

在「天机簿」中查看镜底秘藏的进度。第一世先去经商寻宝，留意那条铜鱼。带回的东西可能恰好是下一世缺少的东西。[查看完整解法和设计来源](docs/玩法与设计.md)。

</details>

## 存档和隐私

游戏在当前浏览器中自动保存，包括进行中的抉择和待继承的结算。最近四十世保留完整年谱，更早的记录保留摘要。游戏本身不向服务器上传存档，也不使用统计服务。

切换设备、更新文件、清理浏览器数据或重新开始前，建议到「设置与存档」导出 JSON。换到新环境后再导入。部分浏览器会限制本地 HTML 存储，看到「未保存」时请手动导出。

## 本地开发

克隆后可以直接打开 `dist/index.html`。要修改故事、界面或规则，使用 Node.js 20 或以上版本。构建和规则测试仅需 Node.js。

```sh
git clone https://github.com/laqfromchina-maker/yinian-wanshi.git
cd yinian-wanshi
npm run build
npm test
npm start
```

打开 <http://127.0.0.1:3000/>。修改文件后重新构建并刷新页面。参阅[开发指南](docs/开发指南.md)了解如何增加奇遇、调整继承规则、运行浏览器测试和制作发行包。

- [版本记录](CHANGELOG.md)和[发行说明](docs/RELEASE-v1.0.0.md)列出功能、限制与文件校验方法。
- 欢迎[提交问题或故事建议](https://github.com/laqfromchina-maker/yinian-wanshi/issues)。反馈细节可参考[贡献指南](CONTRIBUTING.md)。

## 署名与许可

本项目由 [laqfromchina-maker](https://github.com/laqfromchina-maker) 发布，**由 GPT-6.3 Astra 辅助开发**。源码采用 [MIT 许可证](LICENSE)。

事件筛选与分支逻辑改编自 [VickScarlet/remake](https://github.com/VickScarlet/remake)。字体使用 Ma Shan Zheng 和 Noto Serif CJK SC 的子集。上游代码与字体保留各自的许可，详见[第三方声明](THIRD_PARTY_NOTICES.md)。场景与道具插图由 AI 生成。
