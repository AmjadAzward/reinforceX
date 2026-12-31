import csv
import html
import json
import statistics
import textwrap
from io import BytesIO, StringIO

from fastapi import HTTPException, Response


def export(d, fmt):
    data = StringIO()
    writer = csv.writer(data)
    labels = [
        k for k in ("trained", "random", "stress", "fixed", "heuristic") if k in d
    ]
    if fmt == "csv":
        writer.writerow(["seed", *labels])
        for i, row in enumerate(zip(*(d[k] for k in labels))):
            writer.writerow([d["config"]["seed"] + 100000 + i, *row])
        return Response(data.getvalue(), media_type="text/csv")
    if fmt == "training":
        writer.writerow(["episode", "return"])
        writer.writerows(enumerate(d["returns"], 1))
        return Response(data.getvalue(), media_type="text/csv")
    details = {
        k: d[k]
        for k in (
            "id",
            "device",
            "versions",
            "parameters",
            "network",
            "sha256",
            "config",
            "seconds",
            "step",
            "evaluationOf",
        )
        if k in d
    }
    recipe = json.dumps(details, indent=2)
    instructions = "Import the config object in Studio. Evaluation seeds begin at the configured seed plus 100000. Use the same library versions and any referenced parent artifacts."
    if fmt in ("md", "html"):
        rows = [
            f"{k.title()} | {statistics.mean(d[k]):.4f} | {statistics.stdev(d[k]):.4f} | {len(d[k])}"
            for k in labels
        ]
        title = f"ReinforceX · {d['config']['env']} / {d['config']['algo']}"
        note = "Sample SD describes evaluation episodes. This run alone cannot establish convergence or generalization. Multi-agent scores refer to player zero."
        if fmt == "md":
            content = "\n".join(
                [
                    "# " + title,
                    "",
                    "Policy | Mean | SD | Episodes",
                    "---|---:|---:|---:",
                    *rows,
                    "",
                    note,
                    "",
                    "## Reproduction",
                    instructions,
                    "",
                    "```json",
                    recipe,
                    "```",
                ]
            )
            return Response(content, media_type="text/markdown")
        scores = d["returns"]
        chart = ""
        if scores:
            low = min(scores)
            span = max(scores) - low or 1
            points = " ".join(
                f"{800 * i / max(1, len(scores) - 1):.2f},{155 - 150 * (scores[i] - low) / span:.2f}"
                for i in range(0, len(scores), max(1, len(scores) // 1500))
            )
            chart = f'<h2>Training returns by episode</h2><svg viewBox="0 0 800 160"><polyline points="{points}" fill="none" stroke="#14b8a6" /></svg><p>{low:.3f} to {max(scores):.3f} across {len(scores)} episodes</p>'
        content = f'<!doctype html><meta charset="utf-8"><title>{html.escape(title)}</title><body style="max-width:840px;margin:4em auto;background:#0d141b;color:#f1f5f9;font:16px system-ui"><h1>{html.escape(title)}</h1><pre>Policy | Mean | SD | Episodes\n{html.escape(chr(10).join(rows))}</pre><p>{note}</p>{chart}<h2>Reproduction</h2><p>{instructions}</p><pre>{html.escape(recipe)}</pre></body>'
        return Response(content, media_type="text/html")
    if fmt != "pdf":
        raise HTTPException(404, "Unsupported report")
    from reportlab.pdfgen.canvas import Canvas

    file = BytesIO()
    page = Canvas(file)
    page.setTitle("ReinforceX evaluation")
    page.setFont("Helvetica-Bold", 22)
    page.drawString(45, 780, "ReinforceX   /   Evaluation")
    page.setFont("Helvetica", 11)
    c = d["config"]
    for i, line in enumerate(
        [
            d["id"],
            f"{c['env']}   /   {c['algo']}   /   Seed {c['seed']}",
            f"{d['step']} iterations    {len(d['returns'])} complete training episodes    {d.get('seconds', 0):.2f} seconds",
            f"Learning rate {c['lr']}     Discount {c['gamma']}     Initial epsilon {c['epsilon']}",
            "Evaluation uses separate episodes. Team scores refer to player 0.",
        ]
    ):
        page.drawString(45, 745 - i * 20, line)
    for i, key in enumerate(labels):
        values = d[key]
        page.drawString(
            45,
            620 - i * 25,
            f"{key.title()}    mean {statistics.mean(values):.3f}    sample SD {statistics.stdev(values):.3f}    range {min(values):.2f} to {max(values):.2f}",
        )
    page.drawString(45, 460, "Episode returns during training")
    scores = d["returns"]
    if scores:
        lo = min(scores)
        hi = max(scores)
        page.setStrokeColorRGB(0.03, 0.55, 0.48)
        page.drawString(45, 430, f"{hi:.2f}")
        page.drawString(45, 270, f"{lo:.2f}")
        points = [
            (
                100 + 440 * i / max(1, len(scores) - 1),
                275 + 150 * (scores[i] - lo) / (hi - lo or 1),
            )
            for i in range(0, len(scores), max(1, len(scores) // 1000))
        ]
        for a, b in zip(points, points[1:]):
            page.line(*a, *b)
    else:
        page.drawString(45, 420, "No complete training episodes recorded.")
    page.drawString(
        45,
        190,
        "Single training seed. These results do not establish convergence or generalization.",
    )
    lines = [
        chunk
        for line in (instructions + "\n" + recipe).splitlines()
        for chunk in textwrap.wrap(line, width=90, replace_whitespace=False)
    ]
    for start in range(0, len(lines), 66):
        page.showPage()
        page.setFont("Helvetica-Bold", 16)
        page.drawString(45, 790, "ReinforceX   /   Reproduction")
        page.setFont("Courier", 9)
        for i, line in enumerate(lines[start : start + 66]):
            page.drawString(45, 760 - 10.5 * i, line)
    page.save()
    return Response(file.getvalue(), media_type="application/pdf")
