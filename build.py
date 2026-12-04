#!/usr/bin/env python3
"""Assemble le HTML autonome de Valdren à partir des sources.

    python3 build.py            -> dist/valdren-<version>.html
    python3 build.py --check F  -> compare le résultat au fichier F (octet par octet)

Les images restent des fichiers séparés dans assets/ : dans les sources, elles sont
désignées par "@asset:chemin". Le build les convertit en base64 au dernier moment, pour
que les sources restent légères à lire (un portrait en base64 coûte ~10 000 jetons).
"""
import base64, os, re, sys

RACINE = os.path.dirname(os.path.abspath(__file__))
MIME = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg"}


def lire(chemin):
    with open(os.path.join(RACINE, chemin), encoding="utf-8", newline="") as f:
        return f.read()


def actifs(texte):
    """Remplace chaque "@asset:chemin" par l'image encodée en base64."""
    def rep(m):
        chemin = m.group(1)
        with open(os.path.join(RACINE, chemin), "rb") as f:
            donnees = base64.b64encode(f.read()).decode("ascii")
        return f'"data:{MIME[os.path.splitext(chemin)[1]]};base64,{donnees}"'
    return re.sub(r'"@asset:([^"]+)"', rep, texte)


def construire():
    moteur = lire("src/moteur/moteur.js")
    version = re.search(r'const MOTEUR_VERSION="([^"]+)"', moteur).group(1)
    blocs = []
    for ligne in lire("src/ordre.txt").splitlines():
        if not ligne.strip():
            continue
        chemin, _, etiquette = ligne.partition("\t")
        if chemin == "src/moteur/moteur.js":
            etiquette = f"moteur valdren-{version}.html"
        blocs.append(f"<script>\n// ===== {etiquette} =====\n{actifs(lire(chemin))}</script>")
    page = lire("src/page.html")
    page = page.replace("{{STYLE}}", lire("src/theme.css")).replace("{{VERSION}}", version)
    return version, page.replace("{{SCRIPTS}}", "\n".join(blocs))


if __name__ == "__main__":
    version, html = construire()
    if len(sys.argv) > 2 and sys.argv[1] == "--check":
        with open(sys.argv[2], encoding="utf-8", newline="") as f:
            ref = f.read()
        print("identique" if ref == html else f"DIFFÉRENT ({len(ref)} / {len(html)})")
        sys.exit(0 if ref == html else 1)
    os.makedirs(os.path.join(RACINE, "dist"), exist_ok=True)
    sortie = os.path.join(RACINE, "dist", f"valdren-{version}.html")
    with open(sortie, "w", encoding="utf-8", newline="") as f:
        f.write(html)
    print(sortie, f"{len(html.encode('utf-8')) / 1e6:.2f} Mo")
