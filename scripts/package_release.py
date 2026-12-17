"""Make the offline HTML, portable ZIP and checksum list from a tested build."""
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "release"
META = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
TAG = "v" + META["version"]
NAME = META["name"] + "-" + TAG


def collect():
    page = (ROOT / "dist/index.html").read_bytes()
    marker = ('<meta name="version" content="' + META["version"] + '">').encode()
    if marker not in page:
        raise SystemExit("Run npm run build before packaging this version.")
    guide = f"""一念万世 · {TAG}

请用现代浏览器打开同一目录中的 index.html。游戏所需的画面、字体和脚本均已内嵌。
在手机上，请先解压，再选择用浏览器打开。若文件预览器无法运行脚本，请改用电脑浏览器。

第一次玩可以先点两次「度过一年」。遇到洪水时，点击「开启模拟」，选择一个方向。
在镜中活到身故后，挑选物品、技能或境界中的一类带回本世。
更多玩法见游戏右上角的问号按钮。docs/玩法与设计.md 包含支线解法。

存档保存在当前浏览器。更换设备、文件或浏览器前，先在「设置与存档」中导出 JSON。
若出现「未保存」，请在关闭游戏前手动导出。

项目主页  https://github.com/laqfromchina-maker/yinian-wanshi
由 GPT-6.3 Astra 辅助开发。
本项目采用 MIT 许可证。原作代码和字体的许可见 THIRD_PARTY_NOTICES.md 及 assets 目录。

Open index.html in a modern browser. The game is in Simplified Chinese and runs offline.
Export your save from the settings menu before changing devices or replacing the game file.
"""
    files = {"index.html": page, "START-HERE.txt": guide.encode("utf-8-sig")}
    for name in (
        "LICENSE", "THIRD_PARTY_NOTICES.md", "docs/玩法与设计.md",
        "assets/LICENSE-remake.txt", "assets/OFL-MaShanZheng.txt", "assets/OFL-NotoSerif.txt",
    ):
        files[name] = (ROOT / name).read_bytes()
    return files


def main():
    files = collect()
    OUT.mkdir(exist_ok=True)
    page = OUT / (NAME + ".html")
    page.write_bytes(files["index.html"])
    bundle = OUT / (NAME + ".zip")
    with ZipFile(bundle, "w") as archive:
        for name, data in files.items():
            entry = ZipInfo(name, (2026, 12, 17, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(bundle) as archive:
        if archive.testzip() or any(archive.read(k) != v for k, v in files.items()):
            raise SystemExit("ZIP integrity check failed")
    hashes = "".join(f"{sha256(p.read_bytes()).hexdigest()}  {p.name}\n" for p in (page, bundle))
    (OUT / "SHA256SUMS.txt").write_bytes(hashes.encode("ascii"))
    print(hashes, end="")


if __name__ == "__main__":
    main()
