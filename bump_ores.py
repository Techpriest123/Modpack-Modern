#!/usr/bin/env python3
"""
Bump ore vein rarity (and optionally size / density) in a TerraFirmaGreg-Modern checkout.

Targets:
  kubejs/data/<ns>/worldgen/configured_feature/**/vein*/**/*.json   (tfc:*_vein features)
  kubejs/data/tfc/worldgen/placed_feature/*_deposit.json            (minecraft:rarity_filter chance)

Higher rarity = rarer.  Higher size/density = MORE ore per vein.
"""
from __future__ import annotations
import argparse, fnmatch, json, re, sys
from pathlib import Path


def parse_amount(s: str):
    """'2' / 'x2' / '*2' -> multiplier;  '+50' / '-20' -> additive."""
    s = s.strip().lower().replace("\u00d7", "x")
    if s.startswith(("+", "-")):
        return ("add", float(s))
    if s.startswith(("x", "*")):
        s = s[1:]
    v = float(s)
    if v <= 0:
        raise argparse.ArgumentTypeError("multiplier must be > 0")
    return ("mul", v)


def apply_amount(value, amount):
    mode, v = amount
    return value + v if mode == "add" else value * v


def detect_indent(text: str):
    for line in text.split("\n")[1:]:
        if line.startswith("\t"):
            return "\t"
        m = re.match(r"( +)\S", line)
        if m:
            return len(m.group(1))
    return 2


def matches(name: str, rel: str, patterns) -> bool:
    return any(fnmatch.fnmatch(name, p) or fnmatch.fnmatch(rel, p) for p in patterns)


def collect(root: Path, args):
    data = root / "kubejs" / "data"
    if not data.is_dir():
        sys.exit(f"error: {data} not found - point me at the modpack repo root")
    out = []
    for ns in sorted(p for p in data.iterdir() if p.is_dir()):
        cf = ns / "worldgen" / "configured_feature"
        if not cf.is_dir():
            continue
        for f in sorted(cf.rglob("*.json")):
            rel = f.relative_to(cf).as_posix()
            groups = rel.split("/")[:-1]
            if not any(g.startswith("vein") for g in groups):
                continue
            if any("fluid" in g for g in groups) and not args.include_fluid:
                continue
            dim = groups[0] if len(groups) > 1 else ns.name
            if args.dims and dim not in args.dims:
                continue
            if args.only and not matches(f.stem, rel, args.only):
                continue
            if args.exclude and matches(f.stem, rel, args.exclude):
                continue
            out.append((f, dim))
    return out


def tfc_placed(root: Path, args):
    d = root / "kubejs" / "data" / "tfc" / "worldgen" / "placed_feature"
    if not d.is_dir() or args.no_tfc_deposits:
        return []
    res = []
    for f in sorted(d.glob("*_deposit.json")):
        if args.only and not matches(f.stem, f.name, args.only):
            continue
        if args.exclude and matches(f.stem, f.name, args.exclude):
            continue
        res.append(f)
    return res


def main():
    ap = argparse.ArgumentParser(description="Scale TFG ore vein rarity / size / density.",
                                 formatter_class=argparse.RawDescriptionHelpFormatter,
                                 epilog="examples:\n"
                                        "  %(prog)s . --rarity 2 --dry-run\n"
                                        "  %(prog)s . --rarity x2 --size 1.25 --density 0.9\n"
                                        "  %(prog)s . --rarity +50 --only 'surface_*' --dims earth\n")
    ap.add_argument("repo", nargs="?", default=None, help="modpack repo root (default: cwd)")
    ap.add_argument("-C", "--repo", dest="repo_opt", help="same as the positional path, usable anywhere")
    ap.add_argument("--rarity", type=parse_amount, help="vein rarity: 2 / x2 = twice as rare, +50 = add 50 chunks")
    ap.add_argument("--size", type=parse_amount, help="vein size multiplier / offset")
    ap.add_argument("--density", type=parse_amount, help="ore density multiplier / offset (clamped to --max-density)")
    ap.add_argument("--indicators", action="store_true",
                    help="also scale indicator.rarity / indicator.underground_rarity by --rarity")
    ap.add_argument("--dims", default="", help="comma list: earth,nether,moon,mars,venus,beneath (default: all)")
    ap.add_argument("--only", action="append", default=[], metavar="GLOB", help="include only these veins (repeatable)")
    ap.add_argument("--exclude", action="append", default=[], metavar="GLOB", help="skip these veins (repeatable)")
    ap.add_argument("--include-fluid", action="store_true", help="also touch fluid_vein features (oil/gas/water)")
    ap.add_argument("--no-tfc-deposits", action="store_true", help="skip tfc *_deposit.json rarity_filter files")
    ap.add_argument("--max-density", type=float, default=1.0)
    ap.add_argument("--precision", type=int, default=4, help="decimals kept for density (default 4)")
    ap.add_argument("--list", action="store_true", help="just list matched veins and their current values")
    ap.add_argument("--dry-run", action="store_true", help="show what would change, write nothing")
    ap.add_argument("--backup", action="store_true", help="write <file>.bak before overwriting")
    ap.add_argument("--quiet", action="store_true")
    args = ap.parse_args()
    args.dims = [d.strip() for d in args.dims.split(",") if d.strip()]
    if not args.list and not (args.rarity or args.size or args.density):
        ap.error("give at least one of --rarity / --size / --density (or use --list)")

    root = Path(args.repo_opt or args.repo or ".").expanduser().resolve()
    files = collect(root, args)
    changes, touched, skipped, rows = [], 0, 0, []

    def bump(obj, key, amount, path, cast, clamp=None):
        if key not in obj or not isinstance(obj[key], (int, float)):
            return
        old = obj[key]
        new = apply_amount(old, amount)
        if cast is int:
            new = max(1, int(round(new)))
        else:
            new = round(max(0.0001, min(new, clamp if clamp is not None else new)), args.precision)
        if new != old:
            obj[key] = new
            changes.append((path, key, old, new))

    for f, dim in files:
        text = f.read_text(encoding="utf-8")
        try:
            doc = json.loads(text)
        except json.JSONDecodeError as e:
            print(f"skip (bad json): {f} - {e}", file=sys.stderr); skipped += 1; continue
        cfg = doc.get("config")
        if not isinstance(cfg, dict) or not str(doc.get("type", "")).endswith("_vein"):
            skipped += 1; continue
        if args.list:
            rows.append((dim, f.stem, cfg.get("rarity"), cfg.get("size"), cfg.get("density")))
            continue
        rel = f.relative_to(root).as_posix()
        before = json.dumps(doc, sort_keys=True)
        if args.rarity:
            bump(cfg, "rarity", args.rarity, rel, int)
            if args.indicators and isinstance(cfg.get("indicator"), dict):
                for k in ("rarity", "underground_rarity"):
                    bump(cfg["indicator"], k, args.rarity, rel + " [indicator]", int)
        if args.size:
            bump(cfg, "size", args.size, rel, int)
        if args.density:
            bump(cfg, "density", args.density, rel, float, args.max_density)
        if json.dumps(doc, sort_keys=True) != before:
            touched += 1
            if not args.dry_run:
                if args.backup:
                    f.with_suffix(f.suffix + ".bak").write_text(text, encoding="utf-8")
                out = json.dumps(doc, indent=detect_indent(text), ensure_ascii=False)
                f.write_text(out + ("\n" if text.endswith("\n") else ""), encoding="utf-8")

    for f in tfc_placed(root, args):
        text = f.read_text(encoding="utf-8")
        doc = json.loads(text)
        placement = doc.get("placement", [])
        if args.list:
            ch = next((p.get("chance") for p in placement if p.get("type") == "minecraft:rarity_filter"), None)
            rows.append(("tfc", f.stem, ch, "-", "-")); continue
        if not args.rarity:
            continue
        rel = f.relative_to(root).as_posix()
        before = json.dumps(doc, sort_keys=True)
        for p in placement:
            if p.get("type") == "minecraft:rarity_filter":
                bump(p, "chance", args.rarity, rel + " [rarity_filter]", int)
        if json.dumps(doc, sort_keys=True) != before:
            touched += 1
            if not args.dry_run:
                if args.backup:
                    f.with_suffix(f.suffix + ".bak").write_text(text, encoding="utf-8")
                out = json.dumps(doc, indent=detect_indent(text), ensure_ascii=False)
                f.write_text(out + ("\n" if text.endswith("\n") else ""), encoding="utf-8")

    if args.list:
        print(f"{'dim':10}{'vein':34}{'rarity':>8}{'size':>7}{'density':>9}")
        for d, n, r, s, de in rows:
            print(f"{d:10}{n:34}{str(r):>8}{str(s):>7}{str(de):>9}")
        print(f"\n{len(rows)} veins")
        return

    if not args.quiet:
        w = max((len(c[0]) for c in changes), default=10)
        for path, key, old, new in changes:
            print(f"{path:<{w}}  {key:<18} {old} -> {new}")
        mode = "would change" if args.dry_run else "changed"
        print(f"\n{mode}: {touched} file(s), {len(changes)} value(s)  (scanned {len(files)} vein files, skipped {skipped})")
        dens_up = any(k == "density" and new > old for _, k, old, new in changes)
        if dens_up:
            print("note: density > 1 means MORE ore per vein (partially offsets the rarity bump)")
        if any(k == "size" and new > old for _, k, old, new in changes):
            print("note: size > 1 means BIGGER veins (partially offsets the rarity bump)")
        if not args.dry_run and touched:
            print("reminder: only newly generated chunks change - test in a fresh world / far-out chunks")


if __name__ == "__main__":
    main()