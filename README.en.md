# 一念万世 · A Thousand Lives in a Mirror

[中文主页](README.md) · [Download the game](https://github.com/laqfromchina-maker/yinian-wanshi/releases/latest) · [MIT license](LICENSE)

A single-player, text-based cultivation game in Simplified Chinese. At sixteen, you find a mirror that can show you a lifetime in a single moment. At eighteen, a flood threatens your village. You can live out three different futures before you decide what to do at the riverbank.

![A painted mountain landscape beside the player's life chronicle](docs/images/desktop.webp)

## Play offline

Save the [standalone HTML file](https://github.com/laqfromchina-maker/yinian-wanshi/releases/download/v1.0.0/yinian-wanshi-v1.0.0.html) and open it in a modern browser. Alternatively, extract the [offline ZIP](https://github.com/laqfromchina-maker/yinian-wanshi/releases/download/v1.0.0/yinian-wanshi-v1.0.0.zip) and open `index.html`. All art, fonts, styles and game logic are embedded. The game runs without an account or internet connection.

For a first run, click **度过一年** twice. At the flood, note which choices are locked. Click **开启模拟**, choose a path and finish a life. Pick a reward and look again at the choices you have on the riverbank.

## The two timelines

You start with one charge. Each year in the main timeline adds one more. Bank charges for later or spend several in a single year. Each simulation starts with your current character, inventory and any choice still waiting for an answer. Time stands still in the main timeline.

A simulation offers a choice of cultivation, swordsmanship or trade, each with a temporary trait. By default you make the first three decisions. **全程手动** keeps you in control until death, while **一键推演** resolves the remaining decisions for you.

When the simulated life ends, keep one category of gains.

| Choice | What you keep |
| --- | --- |
| 物品 · Possessions | New spirit stones, treasures, equipment and consumables |
| 技能 · Skills | New proficiency in each skill and any secret technique learned |
| 境界 · Cultivation | Experience, including progress toward the next realm, and the resulting lifespan limit |

Only positive changes to each item or stat in the chosen category carry over. Memories of pivotal events can open new choices in the main timeline. Four backgrounds, nine temporary traits, eleven cultivation realms and eight endings are available in v1.0.0.

## Saves and game limits

Progress stays in browser storage. Use **设置与存档 → 导出存档** to export a JSON file before changing devices, replacing the game file, clearing browser data or restarting. Choose **导入存档** to restore it. Some browsers restrict local file storage. If you see **未保存**, export before closing the game.

A simulation ends after at most 160 simulated years. The latest 40 lives keep their full logs. Older lives keep a summary.

## Build and test

The repository includes a playable `dist/index.html`. Node.js 20 or later is sufficient to rebuild it and run the core tests.

```sh
git clone https://github.com/laqfromchina-maker/yinian-wanshi.git
cd yinian-wanshi
npm run build
npm test
npm start
```

Visit <http://127.0.0.1:3000/>. The optional Playwright browser tests run with `npm run test:browser` while the local server is running. See the [development guide in Chinese](docs/开发指南.md) for setup, source layout and a sample event. Feedback and patches are welcome via [GitHub Issues](https://github.com/laqfromchina-maker/yinian-wanshi/issues) and pull requests.

## Credits

Released by [laqfromchina-maker](https://github.com/laqfromchina-maker) with development assistance credited to **GPT-6.3 Astra**. The project uses the [MIT license](LICENSE). Event filtering and branching were adapted from [VickScarlet/remake](https://github.com/VickScarlet/remake). The bundled font subsets retain their SIL Open Font Licenses. See [third-party notices](THIRD_PARTY_NOTICES.md) for the full inventory.
