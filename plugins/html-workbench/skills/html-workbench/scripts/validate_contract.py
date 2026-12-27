#!/usr/bin/env python3
"""Minimal structural validation; semantic review remains mandatory."""
import json,sys
from pathlib import Path

def validate(d):
    errors=[]
    if not isinstance(d,dict): return ["contract must be object"]
    if d.get("contract_version")!=2: errors.append("contract_version must be 2")
    if d.get("artifact_type") not in ("report","workbench"): errors.append("invalid artifact_type")
    if not isinstance(d.get("objective"),str) or not d["objective"].strip(): errors.append("objective required")
    for k in ("profiles","modalities","requirements","not_applicable","assumptions","blockers"):
        if not isinstance(d.get(k),list): errors.append(k+" must be list")
    for k in ("input","output","delivery"):
        if not isinstance(d.get(k),dict): errors.append(k+" must be object")
    delivery=d.get("delivery",{})
    if isinstance(delivery,dict) and delivery.get("mode") not in ("single-file","local-import","offline-bundle","local-server"): errors.append("invalid delivery.mode")
    ids=set()
    req=d.get("requirements",[])
    if isinstance(req,list):
        for r in req:
            if not isinstance(r,dict): errors.append("requirement must be object"); continue
            if not all(isinstance(r.get(k),str) and r[k].strip() for k in ("id","rule","test")): errors.append("requirement needs id/rule/test");continue
            if r["id"] in ids: errors.append("duplicate requirement id: "+r["id"])
            ids.add(r["id"])
            if r.get("level") not in ("MUST","CONDITIONAL_MUST","SHOULD","MAY"):errors.append("invalid level: "+r["id"])
    na=d.get("not_applicable",[])
    if isinstance(na,list):
        for r in na:
            if not isinstance(r,dict) or not all(isinstance(r.get(k),str) and r[k].strip() for k in ("feature","reason")): errors.append("N/A needs feature and reason")
    return errors
if __name__=="__main__":
    try: errors=validate(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")))
    except (OSError,ValueError,IndexError) as e: errors=[str(e)]
    print(json.dumps({"status":"fail" if errors else "pass","errors":errors},ensure_ascii=False,indent=2));sys.exit(bool(errors))
