from io import BytesIO, StringIO
import csv, statistics
from fastapi import Response, HTTPException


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
            "Evaluation uses ten separate episodes. Team scores refer to player 0.",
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
    page.save()
    return Response(file.getvalue(), media_type="application/pdf")
