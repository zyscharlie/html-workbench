#!/usr/bin/env python3
"""Generate a deterministic style spec for an HTML workbench.

Usage:
    python style_seed.py --seed 2026-12-02-workbench
    python style_seed.py --preset W03
    python style_seed.py --list
"""

import argparse
import hashlib
import json

AXES = {
    "theme": ["麦肯锡", "Arctic Frost", "Ocean Depths", "Forest Canopy", "Midnight Galaxy"],
    "layout": ["单栏", "三栏", "双栏", "画布", "步骤", "标签页"],
    "density": ["紧凑", "舒适", "宽松"],
    "control": ["实心按钮", "描边按钮", "分段控件", "图标加文字"],
    "feedback": ["顶部 toast", "行内提示", "状态角标", "底部状态栏"],
    "motion": ["无", "轻微", "明显"],
    "color_role": ["强调色", "语义色", "中性为主", "双色对比"],
}

PRESETS = {
    "W01": ["Arctic Frost", "三栏", "紧凑", "实心按钮", "行内提示", "无", "强调色"],
    "W02": ["Arctic Frost", "单栏", "舒适", "描边按钮", "顶部 toast", "轻微", "中性为主"],
    "W03": ["Ocean Depths", "三栏", "紧凑", "分段控件", "状态角标", "轻微", "语义色"],
    "W04": ["麦肯锡", "双栏", "舒适", "图标加文字", "底部状态栏", "无", "强调色"],
    "W05": ["Forest Canopy", "单栏", "宽松", "描边按钮", "行内提示", "轻微", "中性为主"],
    "W06": ["Midnight Galaxy", "画布", "紧凑", "图标加文字", "状态角标", "明显", "双色对比"],
    "W07": ["Forest Canopy", "步骤", "舒适", "实心按钮", "顶部 toast", "轻微", "语义色"],
    "W08": ["Arctic Frost", "标签页", "紧凑", "分段控件", "底部状态栏", "无", "中性为主"],
    "W09": ["Ocean Depths", "单栏", "宽松", "描边按钮", "行内提示", "轻微", "强调色"],
    "W10": ["麦肯锡", "三栏", "紧凑", "实心按钮", "状态角标", "无", "双色对比"],
    "W11": ["Forest Canopy", "画布", "舒适", "图标加文字", "顶部 toast", "明显", "语义色"],
    "W12": ["Midnight Galaxy", "步骤", "宽松", "描边按钮", "底部状态栏", "轻微", "中性为主"],
}

ORDER = list(AXES.keys())


def pick(seed, axis):
    digest = hashlib.sha256(f"{seed}:{axis}".encode("utf-8")).hexdigest()
    values = AXES[axis]
    return values[int(digest[:8], 16) % len(values)]


def from_seed(seed):
    return {axis: pick(seed, axis) for axis in ORDER}


def from_preset(name):
    values = PRESETS[name.upper()]
    return dict(zip(ORDER, values))


def main():
    parser = argparse.ArgumentParser(description="Constrained deterministic style selection")
    parser.add_argument("--seed")
    parser.add_argument("--preset", choices=list(PRESETS))
    parser.add_argument("--list", action="store_true")
    parser.add_argument("--layout", choices=AXES["layout"])
    parser.add_argument("--allow", action="append", default=[], metavar="AXIS=VALUE,VALUE")
    parser.add_argument("--reuse", help="JSON spec from the same project")
    parser.add_argument("--avoid", action="append", default=[], help="JSON specs to differ from")
    parser.add_argument("--min-diff", type=int, default=0)
    args = parser.parse_args()
    if args.list:
        for name, values in PRESETS.items():
            print(name, " | ".join(values))
        return
    if sum(bool(v) for v in (args.seed,args.preset,args.reuse)) != 1:
        parser.error("provide exactly one --seed, --preset or --reuse")
    allowed = {k:list(v) for k,v in AXES.items()}
    for rule in args.allow:
        key, sep, raw = rule.partition("=")
        values = raw.split(",")
        if not sep or key not in AXES or not values or any(v not in AXES[key] for v in values):
            parser.error("invalid --allow: " + rule)
        allowed[key] = [v for v in allowed[key] if v in values]
    lock = getattr(args, "layout")
    if lock:
        allowed["layout"] = [v for v in allowed["layout"] if v == lock]
    if any(not v for v in allowed.values()): parser.error("incompatible allowed values")
    def load(path):
        with open(path, encoding="utf-8") as fh: obj = json.load(fh)
        obj = obj.get("style_seed",obj)
        if any(obj.get(k) not in AXES[k] for k in ORDER): parser.error("invalid previous spec: " + path)
        return obj
    previous = [load(x) for x in args.avoid]
    if not 0 <= args.min_diff <= len(ORDER)-1: parser.error("min-diff outside visual axes")
    if args.min_diff and not previous: parser.error("--min-diff requires --avoid")
    def acceptable(spec):
        return all(sum(spec[k] != old[k] for k in ORDER if k != "layout") >= args.min_diff for old in previous)
    if args.reuse:
        old = load(args.reuse)
        spec = {k:old[k] for k in ORDER}
        if any(spec[k] not in allowed[k] for k in ORDER) or not acceptable(spec):
            parser.error("reuse conflicts with task or variation constraints")
        meta = {"seed":old.get("seed"),"preset":old.get("preset"),"reused":True}
    else:
        import itertools
        preferred = from_preset(args.preset) if args.preset else from_seed(args.seed)
        seed = args.seed or args.preset
        # Preserve the candidate when possible; otherwise rank the finite allowed space deterministically.
        # Search only task-appropriate choices, not random structures after implementation.
        best = None
        for combo in itertools.product(*(allowed[k] for k in ORDER)):
            spec = dict(zip(ORDER, combo))
            if not acceptable(spec): continue
            rank = (sum(spec[k]!=preferred[k] for k in ORDER), hashlib.sha256((seed+json.dumps(combo,ensure_ascii=False)).encode()).hexdigest())
            if best is None or rank < best[0]: best=(rank,spec)
        if best is None: parser.error("no valid variation; relax constraints explicitly")
        spec=best[1]
        meta={"seed":args.seed,"preset":args.preset}
    spec.update({k:v for k,v in meta.items() if v is not None})
    spec["structure_locked"] = bool(lock or len(allowed["layout"])==1)
    spec["candidate_only"] = not spec["structure_locked"]
    print(json.dumps(spec, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
