"""Diagrammes haute definition pour le memoire TontinePro."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).parent / "figures"
OUT.mkdir(exist_ok=True)

GREEN = (26, 92, 58)
GOLD = (245, 166, 35)
CREAM = (253, 248, 243)
WHITE = (255, 255, 255)
DARK = (33, 37, 41)
GRAY = (90, 90, 90)
LIGHT = (232, 242, 236)
ORANGE = (232, 98, 26)
PURPLE = (124, 58, 237)
BLUE = (37, 99, 235)
SCALE = 3


def font(size: int, bold: bool = False):
    size = size * SCALE
    names = [
        "C:/Windows/Fonts/timesbd.ttf" if bold else "C:/Windows/Fonts/times.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
    ]
    for n in names:
        try:
            return ImageFont.truetype(n, size)
        except OSError:
            continue
    return ImageFont.load_default()


def canvas(w: int, h: int, bg=CREAM):
    return Image.new("RGB", (w * SCALE, h * SCALE), bg)


def save(img: Image.Image, name: str):
    path = OUT / name
    img.save(path, "PNG", optimize=False)
    print("saved", path)
    return path


def rounded(draw, xy, r, fill, outline=None, width=2):
    x1, y1, x2, y2 = [v * SCALE for v in xy]
    r = r * SCALE
    draw.rounded_rectangle([x1, y1, x2, y2], radius=r, fill=fill, outline=outline, width=width * SCALE)


def text(draw, xy, s, size=13, bold=False, fill=DARK, anchor="lt"):
    x, y = xy[0] * SCALE, xy[1] * SCALE
    draw.text((x, y), s, font=font(size, bold), fill=fill, anchor=anchor)


def line(draw, a, b, fill=GREEN, width=2):
    draw.line(
        [a[0] * SCALE, a[1] * SCALE, b[0] * SCALE, b[1] * SCALE],
        fill=fill,
        width=width * SCALE,
    )


def arrow(draw, a, b, fill=GREEN):
    line(draw, a, b, fill=fill, width=2)
    # simple arrow head
    bx, by = b
    ax, ay = a
    import math

    ang = math.atan2(by - ay, bx - ax)
    L = 10
    for da in (2.6, -2.6):
        x = bx - L * math.cos(ang + da)
        y = by - L * math.sin(ang + da)
        line(draw, (x, y), b, fill=fill, width=2)


def box(draw, xy, title, sub="", fill=WHITE, title_fill=GREEN, w_title=14):
    rounded(draw, xy, 10, fill, outline=GREEN, width=2)
    cx = (xy[0] + xy[2]) / 2
    cy = (xy[1] + xy[3]) / 2
    if sub:
        text(draw, (cx, cy - 8), title, size=w_title, bold=True, fill=title_fill, anchor="mm")
        text(draw, (cx, cy + 10), sub, size=11, fill=GRAY, anchor="mm")
    else:
        text(draw, (cx, cy), title, size=w_title, bold=True, fill=title_fill, anchor="mm")


def make_org():
    img = canvas(1100, 720)
    d = ImageDraw.Draw(img)
    text(d, (550, 30), "Organigramme IPSEC SECURENET", 18, True, GREEN, "mt")
    box(d, (390, 80, 710, 150), "Direction generale", "IPSEC SECURENET")
    box(d, (80, 230, 340, 310), "Pole technique", "Developpement et securite")
    box(d, (410, 230, 690, 310), "Pole administratif", "Organisation et finance")
    box(d, (760, 230, 1040, 310), "Pole commercial", "Conseil et formation")
    box(d, (80, 430, 340, 510), "Maitre de stage", "M. ESSOTINA Lelouwe")
    box(d, (410, 430, 690, 510), "Stagiaire", "Projet TontinePro")
    box(d, (760, 430, 1040, 510), "Clients / partenaires", "Entreprises et associations")
    arrow(d, (550, 150), (210, 230))
    arrow(d, (550, 150), (550, 230))
    arrow(d, (550, 150), (900, 230))
    arrow(d, (210, 310), (210, 430))
    arrow(d, (210, 310), (550, 430))
    arrow(d, (900, 310), (900, 430))
    text(d, (550, 680), "Source : travail de l'auteur, d'apres IPSEC SECURENET", 11, False, GRAY, "mt")
    save(img, "fig01-organigramme.png")


def make_arch():
    img = canvas(1100, 760)
    d = ImageDraw.Draw(img)
    text(d, (550, 28), "Architecture generale de TontinePro", 18, True, GREEN, "mt")
    box(d, (70, 90, 340, 280), "Client PWA", "React 19, TypeScript, Zustand", fill=LIGHT)
    text(d, (205, 220), "Smartphone / navigateur", 11, False, GRAY, "mt")
    box(d, (400, 90, 700, 280), "Hebergement", "Netlify, HTTPS, CDN", fill=WHITE)
    box(d, (760, 90, 1030, 280), "Backend BaaS", "Supabase Auth + PostgreSQL", fill=LIGHT)
    arrow(d, (340, 185), (400, 185))
    arrow(d, (700, 185), (760, 185))
    box(d, (70, 360, 340, 520), "Pages", "Auth, Dashboard, Tontines")
    box(d, (400, 360, 700, 520), "Services", "supabaseService, RLS")
    box(d, (760, 360, 1030, 520), "Donnees", "profiles, tontines, tours")
    arrow(d, (205, 280), (205, 360))
    arrow(d, (550, 280), (550, 360))
    arrow(d, (895, 280), (895, 360))
    box(d, (250, 580, 850, 680), "Securite", "HTTPS, Row Level Security, moindre privilege, session Auth")
    text(d, (550, 730), "Source : travail de l'auteur", 11, False, GRAY, "mt")
    save(img, "fig02-architecture.png")


def make_usecase():
    img = canvas(1100, 780)
    d = ImageDraw.Draw(img)
    text(d, (550, 28), "Diagramme de cas d'utilisation", 18, True, GREEN, "mt")
    # actor boxes
    box(d, (40, 320, 200, 410), "Administrateur", fill=LIGHT)
    box(d, (900, 320, 1060, 410), "Membre", fill=LIGHT)
    cases = [
        (360, 90, "Se connecter"),
        (360, 165, "Creer une tontine"),
        (360, 240, "Ajouter un membre"),
        (360, 315, "Planifier un cycle"),
        (360, 390, "Enregistrer une cotisation"),
        (360, 465, "Consulter les rapports"),
        (360, 540, "Recevoir une notification"),
        (360, 615, "Installer la PWA"),
    ]
    for x, y, label in cases:
        rounded(d, (x, y, x + 380, y + 55), 28, WHITE, GREEN, 2)
        text(d, (x + 190, y + 28), label, 13, True, GREEN, "mm")
    for y in (117, 392, 467, 567, 642):
        arrow(d, (200, 365), (360, y))
    for y in (117, 417, 467, 567, 642):
        arrow(d, (900, 365), (740, y))
    text(d, (550, 740), "Source : travail de l'auteur", 11, False, GRAY, "mt")
    save(img, "fig03-usecase.png")


def make_erd():
    img = canvas(1200, 860)
    d = ImageDraw.Draw(img)
    text(d, (600, 24), "Modele relationnel de la base de donnees", 18, True, GREEN, "mt")

    def table(x, y, w, h, title, rows):
        rounded(d, (x, y, x + w, y + h), 8, WHITE, GREEN, 2)
        rounded(d, (x, y, x + w, y + 36), 8, GREEN, GREEN, 2)
        text(d, (x + w / 2, y + 18), title, 13, True, WHITE, "mm")
        yy = y + 48
        for r in rows:
            text(d, (x + 12, yy), r, 11, False, DARK, "lt")
            yy += 20

    table(40, 70, 260, 180, "profiles", ["id (PK, uuid)", "name", "phone", "avatar", "created_at"])
    table(470, 70, 280, 220, "tontines", ["id (PK)", "name, icon, amount", "frequency, status", "color, created_by (FK)", "created_at"])
    table(900, 70, 260, 180, "notifications", ["id (PK)", "user_id (FK)", "title, body, type", "read, created_at"])
    table(40, 360, 320, 240, "tontine_members", ["id (PK)", "tontine_id (FK)", "user_id (FK, nullable)", "name, phone, role", "status, penalty", "joined_at"])
    table(430, 360, 300, 220, "tours", ["id (PK)", "tontine_id (FK)", "member_id (FK)", "due_date, status", "amount, label"])
    table(820, 360, 320, 220, "transactions", ["id (PK)", "tontine_id (FK)", "member_id (FK)", "type, amount, date", "note"])
    arrow(d, (300, 140), (470, 140))
    arrow(d, (300, 160), (900, 160))
    arrow(d, (610, 290), (200, 360))
    arrow(d, (610, 290), (580, 360))
    arrow(d, (610, 290), (980, 360))
    arrow(d, (360, 480), (430, 470))
    arrow(d, (360, 500), (820, 470))
    text(d, (600, 820), "Cardinalites : 1 profil, N tontines ; 1 tontine, N membres, N tours, N transactions", 12, False, GRAY, "mt")
    save(img, "fig04-erd.png")


def make_workflow():
    img = canvas(1100, 420)
    d = ImageDraw.Draw(img)
    text(d, (550, 24), "Workflow d'enregistrement d'une cotisation", 18, True, GREEN, "mt")
    steps = [
        (40, "Choisir\nla tontine"),
        (250, "Saisir le\nmontant"),
        (460, "Declarer le\nmoyen"),
        (670, "Confirmer\nl'enregistrement"),
        (880, "Historique\nRapports"),
    ]
    for i, (x, label) in enumerate(steps):
        rounded(d, (x, 120, x + 180, 240), 14, LIGHT if i % 2 == 0 else WHITE, GREEN, 2)
        lines = label.split("\n")
        text(d, (x + 90, 165), lines[0], 13, True, GREEN, "mm")
        if len(lines) > 1:
            text(d, (x + 90, 190), lines[1], 13, True, GREEN, "mm")
        if i < len(steps) - 1:
            arrow(d, (x + 180, 180), (steps[i + 1][0], 180))
    text(d, (550, 300), "Aucun debit n'est effectue chez un operateur de paiement.", 13, False, ORANGE, "mt")
    text(d, (550, 380), "Source : travail de l'auteur", 11, False, GRAY, "mt")
    save(img, "fig05-workflow-cotisation.png")


def make_auth_flow():
    img = canvas(1100, 520)
    d = ImageDraw.Draw(img)
    text(d, (550, 24), "Sequence d'authentification (telephone + mot de passe)", 18, True, GREEN, "mt")
    actors = [(120, "Utilisateur"), (420, "Application"), (720, "Supabase Auth"), (980, "PostgreSQL")]
    for x, lab in actors:
        box(d, (x - 90, 70, x + 90, 130), lab, fill=LIGHT)
        line(d, (x, 130), (x, 460), GRAY, 1)
    # messages
    msgs = [
        (120, 180, 420, "Saisie telephone / mot de passe"),
        (420, 230, 720, "signIn / signUp"),
        (720, 280, 980, "Trigger profiles"),
        (980, 330, 420, "Profil + tontines"),
        (420, 380, 120, "Dashboard"),
    ]
    for x1, y, x2, lab in msgs:
        arrow(d, (x1, y), (x2, y))
        mx = (x1 + x2) / 2
        text(d, (mx, y - 14), lab, 11, False, DARK, "mm")
    text(d, (550, 490), "Source : travail de l'auteur", 11, False, GRAY, "mt")
    save(img, "fig06-auth-sequence.png")


def make_classes():
    img = canvas(1100, 640)
    d = ImageDraw.Draw(img)
    text(d, (550, 24), "Diagramme de classes (domaine metier)", 18, True, GREEN, "mt")

    def klass(x, y, w, h, name, attrs):
        rounded(d, (x, y, x + w, y + h), 8, WHITE, GREEN, 2)
        rounded(d, (x, y, x + w, y + 34), 8, GREEN, GREEN, 2)
        text(d, (x + w / 2, y + 17), name, 13, True, WHITE, "mm")
        yy = y + 46
        for a in attrs:
            text(d, (x + 10, yy), a, 11, False, DARK, "lt")
            yy += 18

    klass(40, 80, 240, 170, "User", ["id", "name", "phone", "avatar"])
    klass(430, 80, 250, 210, "Tontine", ["id", "name", "amount", "frequency", "members[]"])
    klass(820, 80, 240, 170, "Notification", ["id", "title", "type", "read"])
    klass(40, 360, 250, 190, "Member", ["id", "role", "status", "penalty"])
    klass(430, 360, 250, 190, "Tour", ["id", "dueDate", "status", "amount"])
    klass(820, 360, 250, 190, "Transaction", ["id", "type", "amount", "note"])
    arrow(d, (280, 150), (430, 150))
    arrow(d, (280, 170), (820, 150))
    arrow(d, (555, 290), (165, 360))
    arrow(d, (555, 290), (555, 360))
    arrow(d, (555, 290), (945, 360))
    text(d, (550, 600), "Source : travail de l'auteur", 11, False, GRAY, "mt")
    save(img, "fig07-classes.png")


def make_deploy():
    img = canvas(1100, 420)
    d = ImageDraw.Draw(img)
    text(d, (550, 24), "Chaine de deploiement", 18, True, GREEN, "mt")
    steps = ["Code source\nReact / TS", "Build Vite\ndossier dist/", "Netlify\nHTTPS", "PWA\ninstallable", "Utilisateur\nsmartphone"]
    for i, lab in enumerate(steps):
        x = 40 + i * 215
        box(d, (x, 120, x + 190, 250), lab.split("\n")[0], lab.split("\n")[1] if "\n" in lab else "")
        if i < 4:
            arrow(d, (x + 190, 185), (x + 215, 185))
    text(d, (550, 380), "URL : https://tontine-pro.netlify.app     Source : travail de l'auteur", 12, False, GRAY, "mt")
    save(img, "fig08-deploiement.png")


def wrap_phone(src: Path, dest_name: str):
    """Encadre une capture dans un telephone, sans compression destructive."""
    shot = Image.open(src).convert("RGB")
    # keep original resolution, add frame
    pad = 36 * SCALE
    top = 48 * SCALE
    bot = 40 * SCALE
    w, h = shot.size
    frame = Image.new("RGB", (w + pad * 2, h + top + bot), (20, 20, 20))
    d = ImageDraw.Draw(frame)
    d.rounded_rectangle([0, 0, frame.width - 1, frame.height - 1], radius=48 * SCALE, fill=(20, 20, 20))
    # screen area
    frame.paste(shot, (pad, top))
    # notch
    nw, nh = 120 * SCALE, 18 * SCALE
    nx = (frame.width - nw) // 2
    d.rounded_rectangle([nx, 14 * SCALE, nx + nw, 14 * SCALE + nh], radius=10 * SCALE, fill=(8, 8, 8))
    # home indicator
    hw, hh = 90 * SCALE, 6 * SCALE
    hx = (frame.width - hw) // 2
    hy = frame.height - 18 * SCALE
    d.rounded_rectangle([hx, hy, hx + hw, hy + hh], radius=4 * SCALE, fill=(80, 80, 80))
    save(frame, dest_name)


def main():
    make_org()
    make_arch()
    make_usecase()
    make_erd()
    make_workflow()
    make_auth_flow()
    make_classes()
    make_deploy()
    print("diagrams ok")


if __name__ == "__main__":
    main()
