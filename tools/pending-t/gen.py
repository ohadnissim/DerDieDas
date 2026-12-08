"""Higgsfield takes for the T week. gen.py takes jobs.json  -> work/<name>-1.png, -2.png
   gen.py final jobs.json name=take ... -> the app's files (sticker / cut / icon / scene)"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
S = os.path.dirname(os.path.abspath(__file__)); W = S + "/gen"; os.makedirs(W, exist_ok=True)
APP = "/Volumes/WORK/CLAUDE/Learn German/DerDieDas"
STYLE = "56a6949f-0dc8-4c09-a972-940f8bd2ba9f"
CH = {"mila": "81a49550-6efa-4a9e-9e5e-81f2f37e2084", "mia": "1a34b003-48f7-49f9-b87e-fbda50df0008", "mil": "15959c03-163c-47ce-be89-4b96fa2922c0", "max": "c815a416-a207-4f63-a986-0694152b7dd5"}
up_cache = {}
def ref(r):
    if r in CH: return CH[r]
    if len(r) == 36 and r.count("-") == 4: return r
    if r in up_cache: return up_cache[r]
    png = W + "/ref-" + os.path.basename(r).rsplit(".", 1)[0] + ".png"
    subprocess.run(["magick", os.path.join(APP, r), png], check=True)
    up_cache[r] = json.loads(subprocess.run(["higgsfield", "upload", "create", png, "--json"], capture_output=True, text=True, check=True).stdout)["id"]
    return up_cache[r]
def gen(model, args, refs, out):
    if os.path.exists(out): return out
    cmd = ["higgsfield", "generate", "create", model, *args, "--wait", "--wait-timeout", "4m", "--json"]
    for r in refs: cmd += ["--image-references", r]
    for _ in range(2):
        o = subprocess.run(cmd, capture_output=True, text=True).stdout
        try: d = json.loads(o); jobs = d if isinstance(d, list) else [d]
        except ValueError: jobs = []
        urls = [j["result_url"] for j in jobs if isinstance(j, dict) and j.get("result_url")]
        if urls:
            subprocess.run(["curl", "-s", "-o", out + ".part", urls[0]], check=True); os.replace(out + ".part", out); return out
    print("  ! failed", out, flush=True)
def take(job, t):
    refs = [ref(r) for r in job.get("refs", [])]
    a = ["--prompt", job["prompt"], "--aspect_ratio", job.get("aspect", "1:1"), "--resolution", job.get("res", "1k")]
    r = gen(job.get("model", "nano_banana_flash"), a, refs, f"{W}/{job['name']}-{t}.png"); print(job["name"], t, bool(r), flush=True)
def bgrm(src, out):
    return gen("image_background_remover", [], [json.loads(subprocess.run(["higgsfield", "upload", "create", src, "--json"], capture_output=True, text=True, check=True).stdout)["id"]], out)
def final(job, t):
    src = f"{W}/{job['name']}-{t}.png"; kind = job["kind"]; out = os.path.join(APP, job["out"])
    if kind == "story":
        subprocess.run(["magick", src, "-resize", "1290x720^", "-gravity", "center", "-extent", "1280x720", "-quality", "80", out], check=True)
    elif kind == "scene":
        subprocess.run(["magick", src, "-resize", "800x600^", "-gravity", "center", "-extent", "800x600", "-quality", "80", out], check=True)
    elif kind == "sticker":
        subprocess.run(["magick", src, "-resize", "360x360", "-quality", "82", out], check=True)
        cut = bgrm(src, f"{W}/{job['name']}-{t}-cut.png")
        subprocess.run(["magick", cut, "-channel", "A", "-fx", "a<0.04?0:a", "+channel", "-trim", "+repage", "-resize", "300x300", "-bordercolor", "none", "-border", "6", "-quality", "82", os.path.join(APP, job["cut"])], check=True)
    elif kind == "icon":
        cut = bgrm(src, f"{W}/{job['name']}-{t}-cut.png")
        subprocess.run(["magick", cut, "-channel", "A", "-fx", "a<0.04?0:a", "+channel", "-trim", "+repage", "-resize", "244x244", "-background", "none", "-gravity", "center", "-extent", "256x256", "-quality", "85", out], check=True)
    print("final", job["out"], flush=True)
jobs = {j["name"]: j for j in json.load(open(sys.argv[-1] if sys.argv[1] != "final" else sys.argv[2]))}
if sys.argv[1] == "final":
    picks = dict(x.split("=") for x in sys.argv[3:]) if len(sys.argv) > 3 else {}
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda n: final(jobs[n], picks.get(n, "1")), [n for n in jobs if (not picks or n in picks) and "-" not in picks.get(n, "1")]))
else:
    for j in jobs.values():
        for r in j.get("refs", []): ref(r)
    with ThreadPoolExecutor(3) as ex: list(ex.map(lambda jt: take(*jt), [(j, t) for j in jobs.values() for t in (1, 2)]))
