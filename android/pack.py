# Copies the web game into the app, using the fonts in ./fonts and adding the back-button hook.
import pathlib, re, shutil, sys
game, out = pathlib.Path(sys.argv[1]).read_text(), pathlib.Path(sys.argv[2])
here = pathlib.Path(__file__).parent
faces = "".join(f'@font-face{{font-family:"{family}";font-weight:{weight};src:url({name}) format("truetype")}}'
                for family, weight, name in [("Lilita One", "400", "LilitaOne-Regular.ttf"), ("Fredoka", "300 700", "Fredoka.ttf")])
game, n = re.subn(r'<link rel="preconnect"[^>]*>\n<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', lambda m: f"<style>{faces}</style>", game)
assert n == 1, "font links not found"
hook = '''<script>
window.appBack = () => {
  if (screen === "play") show("paused");
  else if (screen === "paused") show("play");
  else if (screen !== "title") show("title");
  else return false;
  return true;
};
</script>
</body>'''
assert game.count("</body>") == 1
(out / "index.html").write_text(game.replace("</body>", hook))
for font in (here / "fonts").glob("*"):
    shutil.copy(font, out / font.name)
