## 一念万世 v1.0.0 · 镜中一生

十六岁，你得到一面古镜。每过一年，镜中便多出一次活完另一生的机会。等到洪水围住故乡，能带回来的究竟是渡船、剑法，还是足以改变江河的修为？

这是《一念万世》的首个公开稳定版，支持简体中文、桌面与手机浏览器。

### 选择下载文件

| 文件 | 适合谁 |
| --- | --- |
| [yinian-wanshi-v1.0.0.html](https://github.com/laqfromchina-maker/yinian-wanshi/releases/download/v1.0.0/yinian-wanshi-v1.0.0.html) | 想直接玩。下载后用浏览器打开，整款游戏在一个文件里 |
| [yinian-wanshi-v1.0.0.zip](https://github.com/laqfromchina-maker/yinian-wanshi/releases/download/v1.0.0/yinian-wanshi-v1.0.0.zip) | 想离线收藏。解压后打开 `index.html`，内附操作说明和许可全文 |
| [SHA256SUMS.txt](https://github.com/laqfromchina-maker/yinian-wanshi/releases/download/v1.0.0/SHA256SUMS.txt) | 想核对下载文件。此清单包含上面两个文件的 SHA-256 校验值 |

开发者可使用 GitHub 自动提供的 Source code 压缩包，或检出 [v1.0.0 源码](https://github.com/laqfromchina-maker/yinian-wanshi/tree/v1.0.0)。

### 这一版能玩到什么

- 每年积攒一次模拟，从当前抉择进入另一生。可全程手动，也可一键推演至终。
- 身故后三选一，带回新增物品和灵石、各门技能熟练度或境界修为。
- 在天机簿中记住未来，回到原来的时刻改变命运。另有一条需要多世接力才能完成的支线。
- 四种出身、九种镜中命格、十一重境界、八种结局。支持年谱回看、音效、放大叙事文字和减少动效。

### 存档与限制

进度默认保存在当前浏览器中，支持 JSON 导入和导出。更换文件、浏览器或设备前，请先手动导出。部分移动设备的文件预览器不会运行脚本，请用浏览器打开。每次模拟最多经历 160 年，最近 40 世保留完整年谱。

### 校验与署名

在下载目录执行 `sha256sum -c SHA256SUMS.txt` 可同时校验两个文件。macOS 可用 `shasum -a 256 -c SHA256SUMS.txt`。Windows PowerShell 可用 `Get-FileHash .\yinian-wanshi-v1.0.0.html -Algorithm SHA256` 核对单文件。

由 GPT-6.3 Astra 辅助开发。项目采用 [MIT 许可证](https://github.com/laqfromchina-maker/yinian-wanshi/blob/v1.0.0/LICENSE)。上游代码与字体许可见[第三方声明](https://github.com/laqfromchina-maker/yinian-wanshi/blob/v1.0.0/THIRD_PARTY_NOTICES.md)。
