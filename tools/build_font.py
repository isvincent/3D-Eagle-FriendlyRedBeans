"""修改網站文字後執行：python tools/build_font.py
收集網站用到的字，向 Google Fonts 取得昭源環方（Chiron GoRound TC，SIL OFL 1.1）子集，存成離線字型。"""
import pathlib, re, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "vendor" / "fonts"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36"}
SIZE = 330


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def main():
    files = [ROOT / "index.html", *sorted((ROOT / "js").rglob("*.js"))]
    text = "".join(f.read_text("utf-8") for f in files)
    chars = sorted({c for c in text if ord(c) >= 32 and c not in "\ufeff"} | {chr(i) for i in range(32, 127)})
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.woff2"):
        old.unlink()
    css = ["/* 由 tools/build_font.py 產生。Chiron GoRound TC（昭源環方），SIL Open Font License 1.1 */"]
    for n, i in enumerate(range(0, len(chars), SIZE)):
        part = chars[i:i + SIZE]
        url = "https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@500..900&display=swap&text=" + urllib.parse.quote("".join(part), safe="")
        src = re.findall(r"url\((https://[^)]+)\)", get(url).decode())
        data = get(src[0])
        name = f"goround-{n}.woff2"
        (OUT / name).write_bytes(data)
        rng = ",".join(f"U+{ord(c):X}" for c in part)
        css.append(f'@font-face{{font-family:"GoRound";font-weight:500 900;font-display:swap;src:url({name}) format("woff2");unicode-range:{rng}}}')
        print(name, len(part), "字", len(data), "bytes")
    (OUT / "goround.css").write_text("\n".join(css), "utf-8")


main()
