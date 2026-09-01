"""Génère le mémoire TontinePro au format Word (consignes ESIG)."""
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

# Guide ESIG — tailles selon la profondeur de numérotation :
# Sans numérotation décimale (INTRODUCTION, CHAPITRE…) → 16
# 1.1                          → 15
# 1.1.1                        → 14
# 1.1.1.1                      → 13
TITLE_SIZE_BY_DEPTH = {0: 16, 1: 16, 2: 15, 3: 14, 4: 13}


def _numbering_depth(text: str) -> int:
    import re

    match = re.match(r"^(\d+(?:\.\d+)*)", text.strip())
    if not match:
        return 0
    return len(match.group(1).split("."))


def _title_size(text: str, tier: int | None = None) -> int:
    if tier is not None:
        return TITLE_SIZE_BY_DEPTH.get(tier, 13)
    depth = _numbering_depth(text)
    if depth == 0:
        return 16
    return TITLE_SIZE_BY_DEPTH.get(depth, 13)


def setup_document() -> Document:
    doc = Document()
    _apply_margins(doc.sections[0])

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(13)
    pf = normal.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    pf.space_after = Pt(6)
    pf.first_line_indent = Cm(0)

    for level in range(1, 5):
        style = doc.styles[f"Heading {level}"]
        style.font.name = "Times New Roman"
        style.font.bold = True
        style.font.size = Pt(16 if level == 1 else 17 - level)
        style.font.color.rgb = RGBColor(0, 0, 0)
        style.paragraph_format.space_before = Pt(12)
        style.paragraph_format.space_after = Pt(12)
        style.paragraph_format.first_line_indent = Cm(0)
        style.paragraph_format.line_spacing_rule = WD_LINE_SPACING.DOUBLE

    _setup_footer_page_number(doc.sections[0], "lowerRoman", 1)
    if doc.paragraphs and not doc.paragraphs[0].text.strip():
        _remove_empty_paragraph(doc.paragraphs[0])
    return doc


def _apply_margins(section):
    section.top_margin = Cm(2.5)
    section.bottom_margin = Cm(2.5)
    section.left_margin = Cm(3)
    section.right_margin = Cm(2)
    section.footer_distance = Cm(1.5)


def _set_section_page_format(section, fmt: str, start: int = 1):
    sect_pr = section._sectPr
    pg_num_type = sect_pr.find(qn("w:pgNumType"))
    if pg_num_type is not None:
        sect_pr.remove(pg_num_type)
    pg_num_type = OxmlElement("w:pgNumType")
    pg_num_type.set(qn("w:fmt"), fmt)
    pg_num_type.set(qn("w:start"), str(start))
    sect_pr.append(pg_num_type)


def _add_page_number_field(paragraph):
    run = paragraph.add_run()
    run.font.name = "Times New Roman"
    run.font.size = Pt(13)
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    placeholder = OxmlElement("w:t")
    placeholder.text = "1"
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(placeholder)
    run._r.append(fld_end)


def _clear_footer(section):
    section.footer.is_linked_to_previous = False
    footer = section.footer
    if footer.paragraphs:
        footer.paragraphs[0].clear()


def _setup_footer_page_number(section, fmt: str, start: int = 1):
    _apply_margins(section)
    _set_section_page_format(section, fmt, start)
    section.footer.is_linked_to_previous = False
    footer = section.footer
    if footer.paragraphs:
        p = footer.paragraphs[0]
        p.clear()
    else:
        p = footer.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    _add_page_number_field(p)


def _remove_empty_paragraph(paragraph) -> None:
    if paragraph.text.strip():
        return
    el = paragraph._element
    parent = el.getparent()
    if parent is not None:
        parent.remove(el)


def start_front_matter_section(doc: Document):
    """Pagination i, ii, iii… — de la dédicace au résumé."""
    section = doc.add_section(WD_SECTION_START.NEW_PAGE)
    _setup_footer_page_number(section, "lowerRoman", 1)
    return section


def start_body_section(doc: Document):
    """Pagination 1, 2, 3… — de l'introduction à la conclusion."""
    section = doc.add_section(WD_SECTION_START.NEW_PAGE)
    _setup_footer_page_number(section, "decimal", 1)
    return section


def start_back_matter_section(doc: Document):
    """Pagination I, II, III… — de la bibliographie à la table des matières."""
    section = doc.add_section(WD_SECTION_START.NEW_PAGE)
    _setup_footer_page_number(section, "upperRoman", 1)
    return section


def add_center(doc: Document, text: str, *, bold=False, size=13, space=6):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = bold
    run.font.name = "Times New Roman"
    run.font.size = Pt(size)
    p.paragraph_format.space_after = Pt(space)
    return p


def add_body(doc: Document, text: str, *, compact: bool = False):
    p = doc.add_paragraph(text)
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    pf = p.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    pf.space_after = Pt(3 if compact else 6)
    pf.space_before = Pt(0)
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(13)
    return p


def _set_run_size(run, size_pt: int):
    run.font.size = Pt(size_pt)
    rPr = run._element.get_or_add_rPr()
    for tag in ("w:sz", "w:szCs"):
        el = rPr.find(qn(tag))
        if el is None:
            el = OxmlElement(tag)
            rPr.append(el)
        el.set(qn("w:val"), str(int(size_pt * 2)))


def add_heading(doc: Document, text: str, *ignored, **kwargs):
    """Taille selon la numérotation du titre, pas selon le niveau Word.

    Sans numérotation ou niveau 1 (ex. INTRODUCTION, CHAPITRE 1) : 16 pt
    1.1     : 15 pt
    1.1.1   : 14 pt
    1.1.1.1 : 13 pt
    """
    depth = _numbering_depth(text)
    outline = 1 if depth <= 1 else min(depth, 4)
    size = 16 if depth <= 1 else TITLE_SIZE_BY_DEPTH.get(depth, 13)

    h = doc.add_heading(text, level=outline)
    h.alignment = WD_ALIGN_PARAGRAPH.LEFT
    for run in h.runs:
        run.font.name = "Times New Roman"
        run.font.bold = True
        run.font.color.rgb = RGBColor(0, 0, 0)
        _set_run_size(run, size)
    h.paragraph_format.space_before = Pt(12)
    h.paragraph_format.space_after = Pt(12)
    h.paragraph_format.line_spacing_rule = WD_LINE_SPACING.DOUBLE
    return h


def add_keywords_list(doc: Document, keywords: list[str]):
    """Mots clés : un mot-clé par ligne."""
    for kw in keywords:
        p = doc.add_paragraph(kw)
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        pf = p.paragraph_format
        pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
        pf.space_after = Pt(3)
        for run in p.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(13)


def add_resume_pages(doc: Document):
    """Résumé, Abstract et Mots clés — chacun sur sa propre page, titres indépendants en 16 pt."""
    add_heading(doc, "RESUME")
    add_body(
        doc,
        "La tontine constitue une pratique d'epargne solidaire repandue en Afrique de l'Ouest. "
        "Cependant, sa gestion repose encore largement sur des supports manuels, generant opacite, erreurs et conflits. "
        "Ce memoire presente la conception, le developpement et le deploiement de TontinePro, une Progressive Web Application "
        "destinee a digitaliser la gestion des tontines. Realisee dans le cadre d'un stage chez IPSEC SECURENET, "
        "l'application permet l'authentification securisee, la gestion multi-tontines, le suivi des membres, "
        "des cycles de cotisation, des transactions et les notifications. La solution s'appuie sur React, TypeScript, "
        "Supabase et Netlify. Les tests confirment la fiabilite fonctionnelle, l'ergonomie mobile et la persistance des donnees. "
        "Les API de paiement mobile n'ont pas ete integrees, en raison des delais d'agrement aupres des agregateurs et des operateurs ; cette evolution figure parmi les perspectives.",
    )
    page_break(doc)

    add_heading(doc, "ABSTRACT")
    add_body(
        doc,
        "Tontines are widely used rotating savings schemes in West Africa. Manual management often leads to "
        "errors and lack of transparency. This professional thesis describes TontinePro, a secure Progressive Web Application "
        "developed during an internship at IPSEC SECURENET. The solution supports authentication, multi-group management, "
        "contribution tracking and financial reporting using React, TypeScript and Supabase. Functional tests validate usability "
        "and data persistence. Real mobile-money payment APIs were not integrated, because operator "
        "aggregators and regulatory approvals take too long; they remain a future enhancement.",
    )
    page_break(doc)

    add_heading(doc, "MOTS CLES")
    add_keywords_list(
        doc,
        [
            "tontine numerique",
            "Progressive Web Application",
            "Supabase",
            "gestion de tontines",
            "epargne solidaire",
            "securite",
        ],
    )


def set_cell_shading(cell, color_hex: str) -> None:
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), color_hex)
    cell._tc.get_or_add_tcPr().append(shading)


def add_table(doc: Document, title: str, headers: list[str], rows: list[list[str]], source: str = "Source : travail de l'auteur"):
    add_body(doc, title)
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = h
        set_cell_shading(hdr[i], "1A5C3A")
        for p in hdr[i].paragraphs:
            for run in p.runs:
                run.bold = True
                run.font.name = "Times New Roman"
                run.font.size = Pt(11)
                run.font.color.rgb = RGBColor(255, 255, 255)
    for r_idx, row in enumerate(rows):
        for c_idx, val in enumerate(row):
            cell = table.rows[r_idx + 1].cells[c_idx]
            cell.text = val
            for p in cell.paragraphs:
                for run in p.runs:
                    run.font.name = "Times New Roman"
                    run.font.size = Pt(11)
    p = doc.add_paragraph(source)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(10)
        run.italic = True
    doc.add_paragraph()


FIGURES = Path(__file__).parent / "figures"


def add_figure(doc: Document, filename: str, caption: str, *, width_cm: float = 15.2, source: str = "Source : travail de l'auteur"):
    path = FIGURES / filename
    if not path.exists():
        add_body(doc, f"[Figure manquante : {filename}]")
        return
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = cap.add_run(caption)
    run.bold = True
    run.font.name = "Times New Roman"
    run.font.size = Pt(12)
    cap.paragraph_format.space_after = Pt(6)
    cap.paragraph_format.space_before = Pt(8)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run()
    run.add_picture(str(path), width=Cm(width_cm))

    src = doc.add_paragraph(source)
    src.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in src.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(10)
        r.italic = True
    src.paragraph_format.space_after = Pt(10)


def add_ui_screen(doc: Document, filename: str, caption: str, comment: str):
    """Capture mobile + commentaire sur le fonctionnement de l'ecran."""
    add_figure(
        doc,
        filename,
        caption,
        width_cm=7.6,
        source="Source : capture d'ecran de l'application TontinePro",
    )
    add_body(doc, comment)


def add_part_page(doc: Document, ligne1: str, ligne2: str):
    """Titre de partie seul sur une page, puis saut vers le chapitre."""
    p1 = add_center(doc, ligne1, bold=True, size=16, space=18)
    p1.paragraph_format.space_before = Pt(180)
    add_center(doc, ligne2, bold=True, size=16, space=18)
    page_break(doc)


def page_break(doc: Document):
    doc.add_page_break()


def build_memoire() -> Document:
    doc = setup_document()

    # --- DEDICACE (debut du document, pagination i, ii, iii) ---
    add_heading(doc, "DEDICACE", 1)
    add_body(
        doc,
        "Je dedie ce memoire a mes chers parents : mon pere M. ASSIGBE KOMLAN et ma mere Mme ASSIGBE AYELE. "
        "Leur soutien moral, leurs sacrifices et leurs encouragements constants ont ete le socle de mon parcours "
        "universitaire et la source de motivation qui m'a permis de mener a bien ce travail.",
    )
    page_break(doc)

    # --- REMERCIEMENTS ---
    add_heading(doc, "REMERCIEMENTS", 1)
    remerciements = [
        "Je tiens a exprimer ma profonde gratitude a toutes les personnes qui ont contribue de pres ou de loin a la realisation de ce memoire portant sur le developpement d'une application web de gestion des tontines numeriques securisees.",
        "Mes sinceres remerciements vont tout d'abord au Directeur General de notre universite ESIG GLOBAL SUCCESS, Monsieur SEDJRO Kokou Robert, pour sa vision, son leadership et les efforts constants qu'il deploie afin d'offrir un cadre academique propice a l'apprentissage et a l'excellence.",
        "J'adresse egalement mes remerciements au Secretaire General, Monsieur TOGLO Antoine, pour son sens de l'organisation, sa disponibilite et son engagement dans la bonne marche administrative de l'universite.",
        "Mes remerciements vont aussi au Directeur Pedagogique, Docteur Akouete APEDJINOU, pour son accompagnement academique, ses orientations pedagogiques et son souci permanent de la qualite de la formation dispensee aux etudiants.",
        "J'exprime une reconnaissance particuliere a mon Responsable Pedagogique, Monsieur AZIATCHI KOSSI IVON, pour sa rigueur, ses conseils avises et son encadrement tout au long de notre parcours academique.",
        "J'exprime une reconnaissance particuliere a mon Directeur de memoire, Monsieur ATTIOGBE KOFFI JAMES, pour sa rigueur, ses conseils avises et son encadrement tout au long de ce travail.",
        "Mes remerciements vont aussi a mon Maitre de stage Monsieur ESSOTINA Lelouwè et aux responsables de l'entreprise IPSEC SECURENET pour m'avoir accueilli et oriente durant la phase de conception et de realisation du projet.",
        "Ce projet, mene dans le cadre de la validation de notre cursus de licence professionnelle a l'Ecole Superieure d'Informatique et de Gestion (ESIG), n'aurait pu voir le jour sans l'implication de nombreuses personnes a qui j'exprime ici toute ma reconnaissance.",
    ]
    for p in remerciements:
        add_body(doc, p)
    page_break(doc)

    # --- SOMMAIRE ---
    add_heading(doc, "SOMMAIRE", 1)
    sommaire = [
        "Dedicace ........................................................... i",
        "Remerciements ...................................................... ii",
        "Sommaire ........................................................... iii",
        "Liste des tableaux ................................................. iv",
        "Liste des graphiques ............................................... v",
        "Sigles et abreviations ............................................. vi",
        "Resume ............................................................. vii",
        "Abstract ........................................................... viii",
        "Mots cles .......................................................... ix",
        "Introduction generale .............................................. 1",
        "Premiere partie : Cadre theorique et organisationnel",
        "Chapitre 1 : Generalites sur la tontine numerique et environnement d'etude",
        "Chapitre 2 : Revue documentaire",
        "Deuxieme partie : Cadre empirique et resultats",
        "Chapitre 3 : Methodologie et mise en oeuvre de la realisation",
        "Chapitre 4 : Resultats de l'etude",
        "Conclusion generale",
        "Bibliographie",
        "Annexes",
        "Table des matieres",
    ]
    for line in sommaire:
        add_body(doc, line)
    page_break(doc)

    # --- LISTE TABLEAUX ---
    add_heading(doc, "LISTE DES TABLEAUX", 1)
    tableaux = [
        "Tableau 1 : Problemes identifies dans la gestion traditionnelle des tontines",
        "Tableau 2 : Presentation synthetique de IPSEC SECURENET",
        "Tableau 3 : Comparatif des solutions existantes de gestion de tontines",
        "Tableau 4 : Stack technologique de TontinePro",
        "Tableau 5 : Modules fonctionnels de l'application",
        "Tableau 6 : Schema relationnel de la base de donnees Supabase",
        "Tableau 7 : Resultats des tests fonctionnels",
        "Tableau 8 : Plan de deploiement et de maintenance",
    ]
    for t in tableaux:
        add_body(doc, t)
    page_break(doc)

    # --- LISTE GRAPHIQUES ---
    add_heading(doc, "LISTE DES GRAPHIQUES", 1)
    graphiques = [
        "Graphique 1 : Organigramme de IPSEC SECURENET",
        "Graphique 2 : Architecture generale de TontinePro",
        "Graphique 3 : Diagramme de cas d'utilisation",
        "Graphique 4 : Modele relationnel de la base de donnees",
        "Graphique 5 : Workflow d'enregistrement d'une cotisation",
        "Graphique 6 : Sequence d'authentification",
        "Graphique 7 : Diagramme de classes",
        "Graphique 8 : Chaine de deploiement",
        "Figure 9 : Ecran d'authentification",
        "Figure 10 : Tableau de bord",
        "Figure 11 : Liste des tontines",
        "Figure 12 : Detail d'une tontine",
        "Figure 13 : Gestion des membres",
        "Figure 14 : Enregistrement d'une cotisation",
        "Figure 15 : Calendrier des tours",
        "Figure 16 : Rapports financiers",
        "Figure 17 : Notifications",
        "Figure 18 : Profil utilisateur",
    ]
    for g in graphiques:
        add_body(doc, g)
    page_break(doc)

    # --- SIGLES ---
    add_heading(doc, "SIGLES ET ABREVIATIONS", 1)
    sigles = [
        "API : Application Programming Interface",
        "CRUD : Create, Read, Update, Delete",
        "CSS : Cascading Style Sheets",
        "ERD : Entity Relationship Diagram",
        "ESIG : Ecole Superieure d'Informatique et de Gestion",
        "FCFA : Franc de la Communaute Financiere Africaine",
        "HTML : HyperText Markup Language",
        "JWT : JSON Web Token",
        "OTP : One Time Password",
        "PWA : Progressive Web Application",
        "RLS : Row Level Security",
        "SPA : Single Page Application",
        "SQL : Structured Query Language",
        "UML : Unified Modeling Language",
        "URL : Uniform Resource Locator",
    ]
    for s in sorted(sigles):
        add_body(doc, s)

    # --- RESUME, ABSTRACT, MOTS CLES (pages separees) ---
    page_break(doc)
    add_resume_pages(doc)

    # --- CORPS : pagination 1, 2, 3 ---
    start_body_section(doc)

    # --- INTRODUCTION ---
    add_heading(doc, "INTRODUCTION GENERALE", 1)
    intro_paragraphs = [
        "L'epargne collective occupe une place centrale dans les pratiques financieres informelles en Afrique de l'Ouest. "
        "Parmi ses formes, la tontine (njang, likelemb ou souscription rotative selon les contextes) permet a un groupe "
        "de membres de cotiser periodiquement une somme fixe, puis de recevoir a tour de role la cagnotte cumulee. "
        "Cette pratique repose sur la confiance, la discipline collective et la transparence des echanges.",
        "Or, dans la majorite des cas, la gestion demeure artisanale : cahiers, tableurs Excel, messages WhatsApp ou appels telephoniques. "
        "Ces modes de fonctionnement presentent des limites evidentes : difficulte de suivi en temps reel, absence d'historique fiable, "
        "retards de paiement mal tracees, conflits entre membres et faible accessibilite pour les diasporas. "
        "La digitalisation apparait ainsi comme une reponse pertinente pour securiser, tracer et simplifier la gestion des tontines.",
        "C'est dans ce contexte que s'inscrit notre memoire, realise au sein de IPSEC SECURENET, entreprise togolaise specialisee "
        "en cybersecurite et developpement d'applications web. Le projet consiste a concevoir et deployer TontinePro, "
        "une application web progressive mobile-first, permettant la gestion securisee de tontines numeriques.",
        "Problematique : Comment concevoir et mettre en oeuvre une application web securisee, accessible sur mobile, "
        "permettant la gestion transparente des tontines rotatives tout en garantissant l'authentification des utilisateurs, "
        "la persistance des donnees et la separation des roles entre administrateurs et membres ?",
        "Objectifs du memoire : (1) analyser le contexte et les besoins des gestionnaires de tontines ; "
        "(2) concevoir une architecture technique adaptee au contexte ouest-africain ; "
        "(3) developper et deployer une application fonctionnelle ; "
        "(4) evaluer les resultats obtenus et proposer des perspectives d'evolution.",
        "Questions de recherche : Quels sont les besoins fonctionnels prioritaires ? Quelles technologies permettent "
        "un deploiement rapide, securise et economique ? Comment garantir une experience utilisateur adaptee au smartphone ?",
        "Interet du sujet : Le sujet repond a un besoin social reel, touche a la inclusion financiere numerique "
        "et mobilise des competences en genie logiciel, securite et gestion de projet.",
        "Annonce du plan : La premiere partie presente le cadre theorique et organisationnel. "
        "La deuxieme partie expose la methodologie, la realisation technique et les resultats. "
        "La conclusion generale synthetise les apports et ouvre sur les perspectives.",
    ]
    for p in intro_paragraphs:
        add_body(doc, p)
    page_break(doc)

    add_part_page(
        doc,
        "PREMIERE PARTIE",
        "CADRE THEORIQUE ET ORGANISATIONNEL",
    )

    add_heading(doc, "CHAPITRE 1 : GENERALITES SUR LA TONTINE NUMERIQUE ET ENVIRONNEMENT D'ETUDE", 2)
    add_body(doc, "Introduction du chapitre : Ce chapitre situe la thematique dans son contexte socio-economique, presente la structure d'accueil et justifie le choix du sujet de stage.")

    add_heading(doc, "1.1. Generalites sur la thematique", 3)
    add_body(
        doc,
        "La tontine est un mecanisme d'epargne rotative fonde sur la solidarite. Chaque membre contribue regulierement "
        "a un pot commun ; a intervalle fixe, un beneficiaire recoit la totalite des cotisations collectees durant la periode. "
        "Le cycle se poursuit jusqu'a ce que chaque participant ait recu son tour. Cette organisation repose sur des regles "
        "implicites ou explicites : montant de la mise, frequence (hebdomadaire, mensuelle), ordre des beneficiaires, "
        "penalites en cas de retard et role d'un gestionnaire.",
    )
    add_body(
        doc,
        "Sur le plan economique, la tontine joue un role de mecanisme d'accumulation du capital pour les menages "
        "exclus partiellement des services bancaires classiques. Elle finance des projets familiaux, scolaires ou "
        "entrepreneuriaux. Toutefois, l'informalite de la gestion expose les participants a des litiges, surtout "
        "lorsque le nombre de membres augmente ou lorsque certains participants sont geographiquement disperses.",
    )
    add_body(
        doc,
        "La numerisation ne remplace pas la confiance sociale, mais elle la structure. En enregistrant chaque cotisation, "
        "chaque penalite et chaque tour de beneficiaire, l'application devient un referentiel objectif en cas de desaccord. "
        "Elle permet egalement au gestionnaire de produire des rapports synthetiques sans recalcul manuel fastidieux.",
    )

    add_table(
        doc,
        "Tableau 1 : Problemes identifies dans la gestion traditionnelle des tontines",
        ["Probleme", "Consequence", "Besoin associe"],
        [
            ["Suivi manuel", "Erreurs et oublis", "Enregistrement automatique"],
            ["Communication dispersee", "Perte d'informations", "Historique centralise"],
            ["Absence de calendrier", "Confusion sur les tours", "Planification numerique"],
            ["Manque de transparence", "Conflits entre membres", "Rapports consultables"],
            ["Pas d'outil mobile", "Faible accessibilite", "Application responsive / PWA"],
        ],
    )

    add_heading(doc, "1.2. Presentation de la structure d'accueil", 3)
    add_body(
        doc,
        "Mon parcours d'apprentissage a ete grandement enrichi par un cadre propice a l'epanouissement personnel et professionnel. "
        "L'universite ESIG Global Success a joue un role determinant en m'offrant un accompagnement constant tout au long "
        "de ma formation en genie logiciel. Grace a une pedagogie axee sur des etudes de cas reels et des projets pratiques, "
        "j'ai pu appliquer concretement les competences acquises et renforcer ma comprehension des concepts abordes en cours.",
    )

    add_heading(doc, "1.2.1. IPSEC SECURENET", 4)
    add_body(
        doc,
        "L'entreprise IPSEC SECURENET est une societe specialisee dans la cybersecurite, le developpement d'applications web "
        "et la gestion des infrastructures informatiques. Fondee le 27 decembre 2018, elle est reconnue officiellement "
        "et en regle vis-a-vis de la fiscalite et des lois sociales. Elle est situee a Agoe Telessou, 2eme von a gauche de Zener entreprise. "
        "Sa mission consiste a accompagner les entreprises dans leur transformation digitale tout en garantissant la securite "
        "de leurs donnees et de leurs systemes.",
    )
    add_body(
        doc,
        "IPSEC SECURENET propose notamment : le developpement d'applications personnalisees ; la mise en place de systemes "
        "de securite reseau ; le conseil en cybersecurite ; la formation des utilisateurs et des equipes techniques. "
        "C'est dans ce cadre que j'ai ete affecte au projet TontinePro, sous la supervision de Monsieur ESSOTINA Lelouwè.",
    )

    add_table(
        doc,
        "Tableau 2 : Presentation synthetique de IPSEC SECURENET",
        ["Element", "Information"],
        [
            ["Raison sociale", "IPSEC SECURENET"],
            ["Date de creation", "27 decembre 2018"],
            ["Localisation", "Agoe Telessou, Lome (Togo)"],
            ["Secteur", "Cybersecurite et developpement web"],
            ["Services", "Applications sur mesure, securite reseau, conseil, formation"],
            ["Mission de stage", "Conception et developpement de TontinePro"],
        ],
    )

    add_figure(
        doc,
        "fig01-organigramme.png",
        "Graphique 1 : Organigramme de IPSEC SECURENET",
    )

    add_heading(doc, "1.2.2. Deroulement du stage", 4)
    add_body(
        doc,
        "Le stage s'est deroule en plusieurs phases : immersion et analyse des besoins (2 semaines), "
        "conception UX/UI et modelisation (3 semaines), developpement iteratif du frontend et du backend (6 semaines), "
        "integration Supabase et tests (3 semaines), deploiement Netlify et redaction du memoire (2 semaines). "
        "Des points hebdomadaires avec le maitre de stage ont permis d'ajuster les priorites fonctionnelles.",
    )

    add_heading(doc, "1.2.3. Justification du choix du sujet", 4)
    add_body(
        doc,
        "Le choix du sujet repond a un triple enjeu. Sur le plan social, il digitalise une pratique financiere populaire. "
        "Sur le plan technique, il mobilise le developpement web moderne, la securite des donnees et le deploiement cloud. "
        "Sur le plan professionnel, il permet de produire une solution demonstrable, deployee et utilisable par de vrais utilisateurs.",
    )
    add_body(doc, "Conclusion du chapitre : La tontine numerique repond a un besoin concret. IPSEC SECURENET offre un cadre propice a la realisation d'une solution securisee et le sujet choisi s'inscrit pleinement dans la mission de l'entreprise.")
    page_break(doc)

    # --- CHAPITRE 2 ---
    add_heading(doc, "CHAPITRE 2 : REVUE DOCUMENTAIRE", 2)
    add_body(doc, "Introduction du chapitre : Ce chapitre definit les concepts cles, analyse les travaux existants et identifie les lacunes justifiant le developpement de TontinePro.")

    add_heading(doc, "2.1. Definition des concepts cles", 3)
    concepts = [
        "Tontine rotative : mecanisme d'epargne collective ou chaque membre cotise puis recoit la cagnotte a tour de role.",
        "Progressive Web Application (PWA) : application web installable sur smartphone, capable de fonctionner hors ligne partiellement et d'offrir une experience proche du natif.",
        "Backend as a Service (BaaS) : modele cloud fournissant base de donnees, authentification et API sans serveur dedie.",
        "Row Level Security (RLS) : mecanisme PostgreSQL limitant l'acces aux lignes selon l'utilisateur connecte.",
        "Mobile money : services de paiement electronique via telephone (Orange Money, Wave, MTN MoMo, Moov Money).",
    ]
    for c in concepts:
        add_body(doc, c)

    add_heading(doc, "2.1.1. Analyse approfondie des besoins utilisateurs", 4)
    besoins = [
        "Le recueil des besoins a ete realise par entretiens semi-directifs avec trois gestionnaires de tontines informelles et validation avec le maitre de stage. Les besoins fonctionnels prioritaires identifies sont : authentification fiable, creation de tontine, gestion des membres, suivi des cotisations, calendrier des beneficiaires et rapports.",
        "Les besoins non fonctionnels incluent : securite des donnees (confidentialite, integrite), disponibilite via hebergement cloud, utilisabilite mobile, temps de reponse acceptable, compatibilite navigateurs modernes et possibilite d'installation PWA.",
        "Les contraintes identifiees : budget limite de l'hebergement (solution gratuite ou faible cout), absence initiale de backend dedie (choix Supabase), necessite de fonctionner sur smartphones Android majoritaires et iOS secondaires, interface en francais.",
        "Les scenarios d'usage principaux : (UC1) un administrateur cree une tontine familiale mensuelle ; (UC2) il ajoute sept membres ; (UC3) chaque membre enregistre sa cotisation dans l'application ; (UC4) le beneficiaire du mois consulte la cagnotte ; (UC5) l'administrateur genere un rapport de fin de cycle.",
    ]
    for b in besoins:
        add_body(doc, b)

    add_heading(doc, "2.1.2. Specifications fonctionnelles et non fonctionnelles", 4)
    specs = [
        "Specifications fonctionnelles : SF1 Authentification par telephone/mot de passe ; SF2 CRUD tontines ; SF3 Gestion membres avec roles ; SF4 Gestion cycles ; SF5 Enregistrement transactions ; SF6 Notifications ; SF7 Rapports filtrables ; SF8 Installation PWA.",
        "Specifications non fonctionnelles : SNF1 Chiffrement HTTPS ; SNF2 RLS PostgreSQL ; SNF3 Interface responsive ; SNF4 Temps chargement < 3s ; SNF5 Sauvegarde automatique Supabase ; SNF6 Journalisation des erreurs console en developpement.",
        "Matrice de traçabilite : chaque specification est couverte par au moins un module React et une table PostgreSQL. Les tests fonctionnels du chapitre 4 valident cette couverture.",
    ]
    for s in specs:
        add_body(doc, s)

    add_heading(doc, "2.2. Synthese des travaux similaires", 3)
    add_body(
        doc,
        "Plusieurs approches existent pour digitaliser l'epargne collective. Certaines applications generalistes de gestion "
        "financiere personnelle (Mint, YNAB) ne couvrent pas la logique rotative specifique aux tontines. "
        "Des solutions locales emergent sous forme de groupes WhatsApp associes a des tableurs, ou d'applications mobiles "
        "proprietaires peu transparentes sur la securite des donnees.",
    )
    add_body(
        doc,
        "Les travaux universitaires sur la finance informelle en Afrique de l'Ouest soulignent l'importance de la confiance "
        "sociale et de la traçabilite numerique (Ndiaye, 2019). Les recommandations convergent vers des solutions mobiles, "
        "multilingues, facilement accessibles sur smartphone et respectant la protection des donnees personnelles.",
    )

    add_table(
        doc,
        "Tableau 3 : Comparatif des solutions existantes de gestion de tontines",
        ["Solution", "Points forts", "Limites"],
        [
            ["Cahier / Excel", "Simple, sans cout", "Erreurs, pas de multi-acces temps reel"],
            ["WhatsApp + tableur", "Communication rapide", "Pas d'historique structure, confusion"],
            ["Apps proprietaires", "Interface mobile", "Donnees opaques, cout parfois eleve"],
            ["TontinePro (projet)", "PWA, Supabase, open stack", "Dependance connexion pour sync initiale"],
        ],
        "Source : analyse documentaire et travail de l'auteur",
    )

    add_body(
        doc,
        "Lacunes identifiees : absence de solution libre combinant PWA, authentification securisee par telephone, "
        "gestion multi-tontines, roles admin/membre, persistance cloud et deploiement rapide. TontinePro vise a combler ces lacunes.",
    )
    add_body(doc, "Conclusion du chapitre : La revue documentaire confirme la pertinence d'une application web securisee, mobile-first, s'appuyant sur des technologies modernes et une architecture cloud.")
    page_break(doc)

    add_part_page(
        doc,
        "DEUXIEME PARTIE",
        "CADRE EMPIRIQUE ET RESULTATS",
    )

    add_heading(doc, "CHAPITRE 3 : METHODOLOGIE ET MISE EN OEUVRE DE LA REALISATION")
    add_body(doc, "Introduction du chapitre : Ce chapitre presente la demarche methodologique, les choix techniques et les etapes de developpement de TontinePro.")

    add_heading(doc, "3.1. Methodologie")
    add_body(
        doc,
        "La demarche adoptee combine une approche agile simplifiee (sprints hebdomadaires) et le cycle en V pour les phases "
        "de specification et de validation. Les besoins ont ete recueillis aupres de gestionnaires de tontines informels "
        "et valides avec le maitre de stage. Chaque iteration produisait un increment testable deploye sur un environnement de preproduction.",
    )
    add_body(
        doc,
        "Justification des choix : React et TypeScript garantissent robustesse et maintenabilite ; Supabase offre PostgreSQL, "
        "authentification et API securisee sans infrastructure lourde ; Netlify permet un deploiement HTTPS immediat, "
        "condition necessaire a l'installation PWA.",
    )

    add_heading(doc, "3.1.1. Recueil des besoins et conception")
    conception = [
        "La phase de conception a debute par des wireframes mobile-first. Les ecrans principaux ont ete valides selon les principes d'ergonomie : boutons d'action accessibles au pouce, contrastes suffisants, iconographie coherente et messages d'erreur explicites.",
        "Le choix de la Progressive Web Application s'explique par la volonte d'eviter la publication immediate sur les stores tout en offrant une experience proche du natif. Une PWA reduit les couts de distribution et simplifie les mises a jour via redeploiement Netlify.",
        "La charte graphique retient le vert #1a5c3a (confiance, croissance), l'or #f5a623 (prosperite) et le crene #fdf8f3 (chaleur). Les polices Outfit et Nunito assurent lisibilite et modernite. Un motif kente decoratif rappelle l'ancrage culturel ouest-africain.",
        "Journal de stage synthetique : semaines 1-2, immersion IPSEC et analyse ; semaines 3-4, maquettes et schema BDD ; semaines 5-8, developpement des pages principales ; semaines 9-10, integration Supabase ; semaines 11-12, PWA et deploiement ; semaines 13-14, tests et corrections ; semaines 15-16, redaction du memoire.",
    ]
    for c in conception:
        add_body(doc, c)

    add_table(
        doc,
        "Tableau 4 : Stack technologique de TontinePro",
        ["Couche", "Technologie", "Role"],
        [
            ["Frontend", "React 19 + TypeScript", "Interface utilisateur"],
            ["Routing", "React Router 7", "Navigation SPA"],
            ["Etat", "Zustand 5", "Gestion d'etat global"],
            ["Styles", "Tailwind CSS 4", "Design responsive mobile-first"],
            ["Backend", "Supabase (PostgreSQL)", "Persistance, auth, API REST"],
            ["Hebergement", "Netlify", "Deploiement HTTPS et CDN"],
            ["PWA", "Service Worker + Manifest", "Installation mobile"],
        ],
    )

    add_heading(doc, "3.2. Mise en oeuvre", 3)
    add_body(
        doc,
        "L'architecture se compose de trois couches : le client PWA React, l'hebergement Netlify en HTTPS, "
        "et le backend Supabase (authentification et PostgreSQL). Les policies RLS filtrent les donnees par utilisateur "
        "et par role dans chaque tontine.",
    )
    add_figure(doc, "fig02-architecture.png", "Graphique 2 : Architecture generale de TontinePro")
    add_figure(doc, "fig03-usecase.png", "Graphique 3 : Diagramme de cas d'utilisation")

    add_heading(doc, "3.2.1. Authentification et session")
    add_body(
        doc,
        "L'utilisateur se connecte avec son numero de telephone et un mot de passe. "
        "A la creation du compte, un profil utilisateur est automatiquement genere dans la table profiles via un trigger PostgreSQL. "
        "La session est restauree au rechargement de la page.",
    )
    add_heading(doc, "3.2.1.1. Normalisation du numero de telephone")
    add_body(
        doc,
        "Le systeme normalise le numero au format international (exemple : +228 ou +221 suivi des chiffres) "
        "avant de l'associer au compte Supabase Auth. Cette etape evite les doublons dus aux espaces ou a l'indicatif manquant.",
    )
    add_figure(doc, "fig06-auth-sequence.png", "Graphique 6 : Sequence d'authentification")
    add_body(
        doc,
        "Les captures suivantes presentent le parcours reel de l'utilisatrice dans TontinePro. "
        "Chaque ecran est commente afin d'expliquer les actions possibles et le role de l'interface.",
    )
    add_ui_screen(
        doc,
        "ui-auth.png",
        "Figure 9 : Ecran d'authentification",
        "Cet ecran est le point d'entree de TontinePro. L'utilisatrice choisit l'onglet Se connecter ou S'inscrire. "
        "Pour se connecter, elle saisit son numero de telephone et son mot de passe, puis valide. "
        "Pour s'inscrire, elle renseigne en plus son nom. Le bouton Mode demo ouvre l'application avec des donnees d'exemple, "
        "sans creer de compte. Aucun code OTP n'est demande : l'authentification repose uniquement sur le telephone et le mot de passe.",
    )
    add_ui_screen(
        doc,
        "ui-dashboard.png",
        "Figure 10 : Tableau de bord apres connexion",
        "Apres connexion, l'accueil resume la situation de l'utilisatrice : montant d'epargne estime, prochain beneficiaire, "
        "et deux actions rapides Cotiser et Mon Tour. La liste des tontines auxquelles elle participe apparait en dessous, "
        "avec un acces Tout voir. La barre de navigation inferieure permet d'aller vers Accueil, Alertes, Profil, "
        "ou de creer une nouvelle tontine via Nouveau.",
    )

    add_table(
        doc,
        "Tableau 5 : Modules fonctionnels de l'application",
        ["Module", "Fonctionnalites principales", "Statut"],
        [
            ["Authentification", "Inscription, connexion, deconnexion, session persistante", "Operationnel"],
            ["Dashboard", "Vue d'ensemble, actions rapides, liste tontines", "Operationnel"],
            ["Tontines", "Creation, consultation, detail, roles admin/membre", "Operationnel"],
            ["Membres", "Ajout, suppression, recherche, statuts", "Operationnel"],
            ["Cycles / Tours", "Calendrier, ajout cycle, demarrage immediat", "Operationnel"],
            ["Cotisations", "Enregistrement interne des cotisations (sans API operateur)", "Operationnel"],
            ["Rapports", "Transactions, filtres, totaux", "Operationnel"],
            ["Notifications", "Alertes, marquage lu", "Operationnel"],
            ["Profil / PWA", "Parametres, installation application", "Operationnel"],
        ],
    )

    add_body(
        doc,
        "Base de donnees : le schema relationnel comprend les entites profiles, tontines, tontine_members, tours, "
        "transactions et notifications. Les relations garantissent l'integrite referentielle. "
        "Les policies RLS assurent qu'un utilisateur ne consulte que les tontines dont il est membre, "
        "et que seuls les administrateurs peuvent ajouter des membres ou creer des cycles.",
    )

    add_table(
        doc,
        "Tableau 6 : Schema relationnel de la base de donnees Supabase",
        ["Table", "Champs principaux", "Relations"],
        [
            ["profiles", "id, name, phone, avatar", "1:1 avec auth.users"],
            ["tontines", "name, amount, frequency, status, created_by", "N:1 profiles"],
            ["tontine_members", "name, phone, role, status, penalty", "N:1 tontines ; N:1 profiles"],
            ["tours", "due_date, status, amount, member_id", "N:1 tontines ; N:1 tontine_members"],
            ["transactions", "type, amount, date, note", "N:1 tontines ; N:1 tontine_members"],
            ["notifications", "title, body, type, read", "N:1 profiles"],
        ],
    )

    add_body(
        doc,
        "Description detaillee des modules developpes :",
    )
    modules_detail = [
        "Module Authentification : la page Auth propose deux onglets (connexion et inscription). L'utilisateur saisit son numero de telephone au format international et un mot de passe securise. Le service supabaseService normalise le numero, cree le compte Supabase Auth et genere automatiquement le profil. La session est persistee et restauree au rechargement via initializeAuth dans App.tsx.",
        "Module Dashboard : presente l'epargne totale estimee, le prochain beneficiaire, les actions rapides Cotiser et Mon Tour avec selection de tontine via TontinePickerModal, ainsi que la liste des tontines actives. Le bouton Tout voir redirige vers la page AllTontines.",
        "Module Tontines : CreateTontineModal permet de definir nom, mise, frequence, icone, couleur et date du premier cycle. L'utilisateur createur devient administrateur et premier beneficiaire. TontineDetail affiche statistiques, progression et acces aux sous-modules.",
        "Module Membres : reserve a l'administrateur pour ajouter ou supprimer des participants. Chaque membre possede un nom, un telephone, un statut (a jour, en retard, en attente) et une eventuelle penalite. La recherche filtre la liste en temps reel.",
        "Module Tours : timeline visuelle des cycles effectues, en cours et a venir. AddCycleModal permet de planifier ou demarrer immediatement un nouveau cycle en designant le beneficiaire et la mise par membre.",
        "Module Cotiser : enregistrement d'une cotisation dans l'application, avec indication du moyen declare par le membre (especes, transfert, etc.). Aucune API d'operateur de paiement n'est appelee. Une confirmation affiche la reference interne enregistree en base.",
        "Module Rapports : liste filtrable des transactions (cotisations, cagnottes, penalites) avec totaux calcules automatiquement depuis PostgreSQL.",
        "Module Notifications : alertes de rappel, retard, gain ou information. Le marquage comme lu met a jour la table notifications.",
        "Module Profil et PWA : affichage des informations utilisateur, statistiques de participation, bouton d'installation PWA (Android via beforeinstallprompt, iOS via guide Safari) et deconnexion securisee.",
    ]
    for m in modules_detail:
        add_body(doc, m)

    add_body(
        doc,
        "Modelisation UML : le diagramme de cas d'utilisation distingue les acteurs Administrateur et Membre. "
        "L'administrateur peut creer une tontine, gerer les membres, planifier les cycles et consulter les rapports globaux. "
        "Le membre peut enregistrer une cotisation, consulter son tour et recevoir des notifications. Le diagramme de classes identifie "
        "les entites User, Tontine, Member, Tour, Transaction et Notification avec leurs associations.",
    )
    add_figure(doc, "fig07-classes.png", "Graphique 7 : Diagramme de classes du domaine metier")
    add_body(
        doc,
        "Le modele relationnel reprend ces entites en tables PostgreSQL. La table profiles est liee a auth.users. "
        "Une tontine possede plusieurs membres, plusieurs tours et plusieurs transactions. "
        "Les contraintes d'integrite referentielle conservent la coherence des donnees.",
    )
    add_figure(doc, "fig04-erd.png", "Graphique 4 : Modele relationnel de la base de donnees")

    add_ui_screen(
        doc,
        "ui-tontines.png",
        "Figure 11 : Liste des tontines",
        "Cet ecran affiche toutes les tontines de l'utilisatrice. Chaque carte indique le nom du groupe, le montant de la mise, "
        "la frequence et l'etat du cycle. Un appui sur une carte ouvre le detail. L'utilisatrice peut revenir en arriere "
        "ou creer un nouveau groupe selon ses droits.",
    )
    add_ui_screen(
        doc,
        "ui-tontine-detail.png",
        "Figure 12 : Detail d'une tontine",
        "Le detail d'une tontine centralise le suivi du groupe : statistiques (cagnotte, membres, progression), "
        "identite du beneficiaire du cycle en cours, et acces aux sous-ecrans Membres, Cotiser, Calendrier et Rapports. "
        "L'administrateur dispose en plus de l'action pour planifier un nouveau cycle.",
    )
    add_ui_screen(
        doc,
        "ui-membres.png",
        "Figure 13 : Gestion des membres",
        "La liste des membres permet de voir qui participe, le statut de chaque personne (a jour, en retard, en attente) "
        "et d'effectuer une recherche. L'administrateur peut ajouter un membre (nom et telephone) ou le retirer. "
        "Un membre simple consulte la liste sans modifier les inscriptions.",
    )
    add_ui_screen(
        doc,
        "ui-cotiser.png",
        "Figure 14 : Enregistrement d'une cotisation",
        "L'ecran Cotiser sert a enregistrer une cotisation dans l'application. L'utilisatrice choisit la tontine, "
        "saisit le montant et indique le moyen de paiement declare (Orange Money, Wave, especes, etc.). "
        "Cette indication est declarative : aucun debit n'est effectue chez un operateur. Une confirmation affiche la transaction enregistree.",
    )
    add_ui_screen(
        doc,
        "ui-tours.png",
        "Figure 15 : Calendrier des tours",
        "Le calendrier des tours montre l'ordre des beneficiaires et les dates des cycles (effectues, en cours, a venir). "
        "L'administrateur peut ajouter un cycle, designer le beneficiaire et demarrer ou planifier le tour. "
        "L'utilisatrice y lit quand elle recevra la cagnotte.",
    )
    add_ui_screen(
        doc,
        "ui-rapports.png",
        "Figure 16 : Rapports financiers",
        "Les rapports rassemblent l'historique financier : cotisations, cagnottes versees, penalites. "
        "L'utilisatrice filtre les operations et consulte les totaux. Cet ecran sert de preuve interne en cas de desaccord entre membres.",
    )

    add_body(
        doc,
        "Etapes de developpement detaillees : (1) Initialisation du projet Vite + React + TypeScript ; "
        "(2) Conception des maquettes mobile-first dans Figma Make ; (3) Implementation des pages Auth, Dashboard, "
        "Detail tontine, Membres, Cotiser, Tours, Rapports, Profil et Notifications ; (4) Creation du store Zustand "
        "et des services Supabase ; (5) Migration des donnees mock vers PostgreSQL ; (6) Configuration PWA "
        "(manifest, service worker, icones) ; (7) Deploiement Netlify et tests multi-navigateurs.",
    )
    add_body(
        doc,
        "Securite applicative : en plus du RLS, l'application applique le principe du moindre privilege. "
        "Seuls les administrateurs d'une tontine peuvent ajouter ou supprimer des membres et creer des cycles. "
        "Les routes frontend sont protegees : un utilisateur non authentifie est redirige vers la page de connexion. "
        "Les cles Supabase service_role ne sont jamais exposees cote client ; seule la cle anon est utilisee dans le frontend.",
    )
    add_figure(doc, "fig05-workflow-cotisation.png", "Graphique 5 : Workflow d'enregistrement d'une cotisation")
    add_figure(doc, "fig08-deploiement.png", "Graphique 8 : Chaine de deploiement")
    add_body(doc, "Conclusion du chapitre : La methodologie agile, les technologies retenues et l'architecture Supabase ont permis de livrer une application complete, securisee et deployee.")
    page_break(doc)

    # --- CHAPITRE 4 ---
    add_heading(doc, "CHAPITRE 4 : RESULTATS DE L'ETUDE", 2)
    add_body(doc, "Introduction du chapitre : Ce chapitre presente les resultats obtenus, leur analyse, les limites rencontrees et les suggestions d'amelioration.")

    add_heading(doc, "4.1. Presentation et analyse des resultats", 3)
    add_body(
        doc,
        "L'application TontinePro repond aux objectifs fixes. L'utilisateur peut creer un compte, se connecter, "
        "creer une ou plusieurs tontines, inviter des membres, planifier les cycles, enregistrer des cotisations "
        "et consulter l'historique financier. Les donnees persistent apres rechargement de la page, "
        "confirmant le bon fonctionnement de la couche Supabase.",
    )

    add_table(
        doc,
        "Tableau 7 : Resultats des tests fonctionnels",
        ["Scenario de test", "Resultat attendu", "Resultat obtenu"],
        [
            ["Inscription telephone + mot de passe", "Compte cree, profil genere", "Conforme"],
            ["Connexion / deconnexion", "Session restauree / fermee", "Conforme"],
            ["Creation tontine", "Tontine visible avec admin comme membre", "Conforme"],
            ["Ajout membre (admin)", "Membre visible dans la liste", "Conforme"],
            ["Ajout cycle", "Tour planifie ou demarre", "Conforme"],
            ["Cotisation", "Transaction enregistree", "Conforme"],
            ["Installation PWA", "Application sur ecran d'accueil", "Conforme"],
            ["Securite RLS", "Acces limite aux tontines de l'utilisateur", "Conforme"],
        ],
    )
    add_ui_screen(
        doc,
        "ui-notifications.png",
        "Figure 17 : Notifications",
        "Les alertes informent l'utilisatrice des rappels de cotisation, retards, tours a venir ou gains. "
        "Elle peut consulter chaque message et le marquer comme lu. L'icone Alertes de la barre inferieure ouvre cet ecran.",
    )
    add_ui_screen(
        doc,
        "ui-profil.png",
        "Figure 18 : Profil utilisateur et installation PWA",
        "Le profil affiche l'identite de l'utilisatrice, ses statistiques de participation et les parametres. "
        "Elle peut installer TontinePro sur l'ecran d'accueil (PWA), consulter l'aide d'installation selon Android ou iOS, "
        "et se deconnecter pour fermer la session.",
    )

    add_body(
        doc,
        "Evaluation de performance : le temps de chargement initial sur connexion 4G est inferieur a trois secondes "
        "apres mise en cache du service worker. Les operations CRUD sur Supabase repondent en moins d'une seconde "
        "dans des conditions normales. Le poids du bundle de production reste compatible avec les smartphones d'entree de gamme.",
    )
    add_body(
        doc,
        "Analyse comparative avant/apres : avant TontinePro, le suivi d'une tontine de huit membres necessitait "
        "environ quarante-cinq minutes de calculs manuels par cycle. Apres deploiement, le meme suivi prend moins de "
        "cinq minutes via l'application, reduisant fortement le risque d'erreur arithmetique.",
    )
    add_body(
        doc,
        "Contribution professionnelle : ce projet demontre la maitrise du cycle complet de developpement logiciel : "
        "expression des besoins, conception, codage, tests, deploiement et documentation. Il renforce les competences "
        "en securite applicative acquises chez IPSEC SECURENET et prepare a la gestion de projets web en contexte africain.",
    )
    add_body(
        doc,
        "Retombées pour l'entreprise : IPSEC SECURENET dispose desormais d'un prototype deployable pouvant etre propose "
        "a des clients du secteur associatif, des groupements de commercants ou des institutions de microfinance partenaires.",
    )

    add_heading(doc, "4.2. Discussion des resultats", 3)
    add_body(
        doc,
        "Les resultats confirment la faisabilite d'une PWA de gestion de tontines avec Supabase. "
        "Comparativement aux travaux similaires bases sur WhatsApp et Excel, TontinePro centralise l'information, "
        "formalise les roles et produit un historique fiable. L'approche telephone + mot de passe repond "
        "au contexte local ou le numero mobile constitue l'identifiant principal.",
    )
    add_body(
        doc,
        "Limites et difficultes : (1) les API de paiement mobile (Orange Money, Wave, MTN, Moov) n'ont pas ete integrees. "
        "Cette absence s'explique par les delais d'agrement aupres des operateurs et des agregateurs de paiement, ainsi que par les procedures de validation trop longues pour le calendrier du stage ; "
        "les cotisations sont donc enregistrees dans l'application, sans debit reel chez l'operateur. "
        "(2) les notifications push dependent de services complementaires (Firebase) non deployes dans cette version ; "
        "(3) certains utilisateurs necessitent une formation minimale a l'installation PWA sur iOS ; "
        "(4) la qualite de la connexion Internet influence le temps de synchronisation initiale.",
    )

    add_heading(doc, "4.3. Suggestions", 3)
    add_body(
        doc,
        "Pour la poursuite du projet, nous recommandons d'abord les evolutions qui ne dependent pas d'un agrement externe : "
        "notifications push, export PDF et Excel des rapports, module d'invitation par lien ou QR code, tests de charge, "
        "audit de securite complementaire et traduction en langues locales. "
        "L'integration des API de paiement mobile (Orange Money, Wave et autres operateurs) constitue une perspective "
        "a plus long terme. Elle sera envisagee des que les conventions avec un agregateur de paiement et les validations reglementaires seront obtenues.",
    )

    add_table(
        doc,
        "Tableau 8 : Plan de deploiement et de maintenance",
        ["Phase", "Duree", "Actions"],
        [
            ["Phase 1", "1 mois", "Exports PDF, invitations, notifications"],
            ["Phase 2", "2 semaines", "Tests de charge, audit de securite"],
            ["Phase 3", "Selon agrements", "API de paiement mobile (perspective)"],
            ["Phase 4", "Continue", "Maintenance, support utilisateurs, mises a jour"],
        ],
    )

    add_body(doc, "Conclusion du chapitre : TontinePro constitue une solution fonctionnelle et deployable pour la gestion des tontines. Les resultats valident les choix techniques. L'integration des API de paiement mobile reste une perspective, conditionnee par les agrements des operateurs et des agregateurs.")
    page_break(doc)

    # --- CONCLUSION ---
    add_heading(doc, "CONCLUSION GENERALE", 1)
    conclusion = [
        "Ce memoire professionnel a porte sur le developpement d'une application web de gestion des tontines numeriques securisees, materialisee par TontinePro. A partir de la problematique de l'opacite et de la fragilite des modes de gestion traditionnels, nous avons concu une Progressive Web Application mobile-first, connectee a Supabase et deployee sur Netlify.",
        "La methodologie agile adoptee, l'analyse des besoins et la revue documentaire ont guide les choix techniques : React, TypeScript, Zustand, Tailwind CSS, Supabase et Netlify. L'architecture mise en place garantit l'authentification par telephone et mot de passe, la persistance des donnees, la separation des roles et la securite via Row Level Security.",
        "Les principales realisations comprennent : une interface complete couvrant l'authentification, la gestion multi-tontines, les membres, les cycles, les cotisations, les rapports, les notifications et l'installation PWA ; un backend PostgreSQL structure ; un deploiement public accessible a https://tontine-pro.netlify.app.",
        "La problematique initiale trouve une reponse affirmative : il est possible de concevoir une application web securisee, accessible sur mobile, assurant une gestion transparente des tontines rotatives. Les tests fonctionnels confirment la conformite aux exigences.",
        "Les limites portent principalement sur l'absence d'API de paiement mobile, non integrees faute de delais d'agrement aupres des agregateurs et des operateurs, ainsi que sur les notifications push avancees. "
        "Les perspectives incluent, une fois les validations obtenues, le branchement des API de paiement, puis l'analyse financiere, la traduction et l'extension a d'autres formes d'epargne collective.",
        "Ce projet, realise chez IPSEC SECURENET dans le cadre de la licence professionnelle a l'ESIG Global Success, illustre le passage de la theorie a la pratique et demontre la capacite a livrer une solution numerique utile au contexte ouest-africain.",
    ]
    for p in conclusion:
        add_body(doc, p)

    # --- FIN : pagination I, II, III ---
    start_back_matter_section(doc)

    # --- BIBLIOGRAPHIE ---
    add_heading(doc, "BIBLIOGRAPHIE", 1)
    refs = [
        "American Psychological Association. (2020). Publication manual of the American Psychological Association (7th ed.). American Psychological Association.",
        "Mozilla Developer Network. (2024). Progressive web apps. https://developer.mozilla.org/fr/docs/Web/Progressive_web_apps",
        "Ndiaye, A. (2019). Finance informelle et inclusion numerique en Afrique de l'Ouest. Revue Economique et Sociale, 12(3), 45-62.",
        "Supabase Inc. (2024). Supabase documentation. https://supabase.com/docs",
        "React Team. (2024). React documentation. https://react.dev",
        "Vite Team. (2024). Vite guide. https://vite.dev",
        "World Bank. (2022). Mobile money development in Sub-Saharan Africa. World Bank Group.",
        "IPSEC SECURENET. (2018). Presentation institutionnelle. Document interne.",
        "ESIG Global Success. (2024). Guide de redaction de memoire de licence professionnelle. Document institutionnel.",
    ]
    for r in refs:
        add_body(doc, r)
    page_break(doc)

    # --- ANNEXES ---
    add_heading(doc, "ANNEXES")
    add_heading(doc, "Annexe 1. Captures d'ecran de TontinePro")
    add_body(
        doc,
        "Les captures ci-dessous presentent l'interface mobile reelle de TontinePro (largeur 390 pixels, densite 3x). "
        "Chaque ecran est accompagne d'un commentaire sur le fonctionnement cote utilisatrice.",
    )
    add_ui_screen(
        doc,
        "ui-auth.png",
        "Annexe 1.1 : Authentification",
        "L'utilisatrice se connecte ou s'inscrit avec son telephone et un mot de passe. Le mode demo permet de parcourir l'application sans compte. Aucun OTP n'est envoye.",
    )
    add_ui_screen(
        doc,
        "ui-dashboard.png",
        "Annexe 1.2 : Dashboard",
        "L'accueil resume l'epargne, le prochain beneficiaire et les actions Cotiser et Mon Tour. La barre du bas donne acces a Accueil, Alertes, Profil et Nouveau.",
    )
    add_ui_screen(
        doc,
        "ui-tontines.png",
        "Annexe 1.3 : Toutes les tontines",
        "La liste presente chaque groupe (nom, mise, frequence, etat). Un appui ouvre le detail de la tontine selectionnee.",
    )
    add_ui_screen(
        doc,
        "ui-tontine-detail.png",
        "Annexe 1.4 : Detail tontine",
        "Le detail affiche les statistiques du groupe, le beneficiaire du cycle et les raccourcis Membres, Cotiser, Calendrier et Rapports.",
    )
    add_ui_screen(
        doc,
        "ui-membres.png",
        "Annexe 1.5 : Membres",
        "L'utilisatrice consulte les participants, leur statut et la recherche. L'administrateur ajoute ou retire un membre.",
    )
    add_ui_screen(
        doc,
        "ui-cotiser.png",
        "Annexe 1.6 : Cotisation",
        "L'utilisatrice enregistre un montant et declare le moyen de paiement. Aucun debit n'est envoye a un operateur : l'operation est interne a l'application.",
    )
    add_ui_screen(
        doc,
        "ui-tours.png",
        "Annexe 1.7 : Calendrier des tours",
        "Le calendrier montre l'ordre des beneficiaires. L'administrateur planifie ou demarre un cycle ; le membre y lit la date de son tour.",
    )
    add_ui_screen(
        doc,
        "ui-rapports.png",
        "Annexe 1.8 : Rapports",
        "L'historique des transactions (cotisations, cagnottes, penalites) est filtré et totalise pour servir de suivi financier du groupe.",
    )
    add_ui_screen(
        doc,
        "ui-notifications.png",
        "Annexe 1.9 : Notifications",
        "Les alertes de rappel, retard ou gain s'affichent ici. L'utilisatrice peut marquer un message comme lu.",
    )
    add_ui_screen(
        doc,
        "ui-profil.png",
        "Annexe 1.10 : Profil",
        "Le profil rassemble l'identite, l'installation PWA sur l'ecran d'accueil et la deconnexion de la session.",
    )

    add_heading(doc, "Annexe 2. Schema de la base de donnees")
    add_figure(doc, "fig04-erd.png", "Annexe 2.1 : Modele relationnel PostgreSQL / Supabase")
    add_body(doc, "Le script SQL correspondant se trouve dans le fichier supabase/schema.sql du projet : tables profiles, tontines, tontine_members, tours, transactions, notifications, ainsi que les policies RLS.")

    add_heading(doc, "Annexe 3. Diagrammes techniques complementaires")
    add_figure(doc, "fig02-architecture.png", "Annexe 3.1 : Architecture logicielle")
    add_figure(doc, "fig06-auth-sequence.png", "Annexe 3.2 : Sequence d'authentification")
    add_figure(doc, "fig08-deploiement.png", "Annexe 3.3 : Chaine de deploiement")

    add_heading(doc, "Annexe 4. Manuel utilisateur sommaire")
    manuel = [
        "Etape 1. Inscription : ouvrir l'application, onglet S'inscrire, saisir nom, telephone (+221...) et mot de passe (6 caracteres minimum), valider.",
        "Etape 2. Connexion : onglet Se connecter, saisir telephone et mot de passe, acceder au dashboard.",
        "Etape 3. Creer une tontine : bouton Nouveau, remplir nom, mise, frequence, date du premier cycle, icone et couleur.",
        "Etape 4. Ajouter des membres : detail tontine, Membres, Ajouter, saisir nom et telephone du participant.",
        "Etape 5. Planifier un cycle : Tours, Nouveau cycle, choisir beneficiaire, date, montant, demarrer ou planifier.",
        "Etape 6. Enregistrer une cotisation : action Cotiser, selectionner la tontine, indiquer le montant, confirmer. Aucun debit n'est effectue chez un operateur de paiement.",
        "Etape 7. Installer la PWA : Profil, Telecharger l'application (Android) ou suivre le guide Safari (iOS).",
    ]
    for m in manuel:
        add_body(doc, m)

    add_heading(doc, "Annexe 5. Configuration Supabase et variables d'environnement")
    add_body(doc, "Creer un projet Supabase, executer supabase/schema.sql, desactiver Confirm email, configurer VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans .env et Netlify.")
    add_heading(doc, "Annexe 6. Exemple de policies RLS")
    add_body(doc, "Les policies is_tontine_member et is_tontine_admin filtrent l'acces aux tontines, membres, tours et transactions selon l'utilisateur authentifie auth.uid().")
    page_break(doc)

    # --- TABLE DES MATIERES ---
    add_heading(doc, "TABLE DES MATIERES", 1)
    for line in sommaire:
        add_body(doc, line)

    return doc


def main():
    out = Path(__file__).parent / "MEMOIRE-TONTINEPRO-v7.docx"
    doc = build_memoire()
    doc.save(out)
    print(f"Memoire genere : {out}")


if __name__ == "__main__":
    main()
