"""Generate a local evidence draft from reviewed project files."""
from pathlib import Path
from subprocess import check_output
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib.styles import getSampleStyleSheet

root = Path(__file__).resolve().parent
styles = getSampleStyleSheet()
story = [Paragraph("SlotCheck | Development evidence", styles["Title"])]
def section(title, content):
    story.append(Paragraph(title, styles["Heading2"]))
    for line in content.splitlines():
        if line.strip():
            style = "Heading3" if line.startswith("##") else "BodyText"
            story.append(Paragraph(escape(line.lstrip("# ")), styles[style]))
            story.append(Spacer(1, 4))

section("Development record", (root/"evidence.md").read_text())
story.append(PageBreak())
section("Project commits", check_output(["git","log","--format=%h %s"], cwd=root, text=True))
section("Latest local test summary", "\n".join((root/"test-results.txt").read_text().splitlines()[-8:]))
SimpleDocTemplate(str(root/"SlotCheck-draft.pdf")).build(story)
