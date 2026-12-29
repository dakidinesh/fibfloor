# Copies the web game into the app, using the fonts (and their licence) in ./fonts.
import pathlib, re, shutil, sys
game, out = pathlib.Path(sys.argv[1]).read_text(), pathlib.Path(sys.argv[2])
here = pathlib.Path(__file__).parent
faces = "".join(f'@font-face{{font-family:"{family}";font-weight:{weight};src:url({name}) format("truetype")}}'
                for family, weight, name in [("Lilita One", "400", "LilitaOne-Regular.ttf"), ("Fredoka", "300 700", "Fredoka.ttf")])
game, n = re.subn(r'<link rel="preconnect"[^>]*>\n<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', lambda m: f"<style>{faces}</style>", game)
assert n == 1, "font links not found"
(out / "index.html").write_text(game)
for font in (here / "fonts").glob("*"):
    shutil.copy(font, out / font.name)
