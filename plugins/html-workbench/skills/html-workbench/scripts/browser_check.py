#!/usr/bin/env python3
"""Generic smoke only. No claims of functional, semantic or visual acceptance."""
import argparse,json,sys
from pathlib import Path

def main():
    ap=argparse.ArgumentParser();ap.add_argument("html",type=Path);ap.add_argument("--out",type=Path,default=Path("qa"));ap.add_argument("--allow-network",action="store_true");ap.add_argument("--no-print",action="store_true");ap.add_argument("--executable",help="optional installed Chromium executable");a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
    result={"scope":"generic smoke; domain tests and screenshot review separate","status":"not-run","checks":[],"errors":[]}
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            browser=pw.chromium.launch(**({"executable_path":a.executable} if a.executable else {}))
            for width,height in [(1440,900),(390,844)]:
                ctx=browser.new_context(viewport={"width":width,"height":height},accept_downloads=True,service_workers="block")
                errors=[];network=[];failed=[]
                if not a.allow_network:
                    def block(route):
                        if route.request.url.startswith(("http://","https://")):
                            network.append(route.request.url);route.abort()
                        else: route.continue_()
                    ctx.route("**/*",block)
                page=ctx.new_page();page.on("pageerror",lambda e: errors.append(str(e)));page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None);page.on("requestfailed",lambda r: failed.append(r.url))
                page.goto(a.html.resolve().as_uri(),wait_until="load",timeout=30000)
                page.screenshot(path=str(a.out/f"viewport-{width}.png"),animations="disabled")
                info=page.evaluate("""() => ({title:document.title, overflow:document.documentElement.scrollWidth > innerWidth + 1, duplicateIds:[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!==i), brokenAnchors:[...document.querySelectorAll('a[href^="#"]')].map(e=>e.getAttribute('href')).filter(x=>x.length>1&&!document.getElementById(decodeURIComponent(x.slice(1))))})""")
                if width==1440 and not a.no_print: page.pdf(path=str(a.out/"print.pdf"),print_background=True)
                info.update({"viewport":width,"errors":errors,"blocked_requests":network,"failed_requests":failed});info["status"]="fail" if any([info["overflow"],info["duplicateIds"],info["brokenAnchors"],errors,network,failed]) else "pass";result["checks"].append(info);ctx.close()
            browser.close()
        result["status"]="pass" if all(x["status"]=="pass" for x in result["checks"]) else "fail"
    except Exception as e: result["errors"].append(str(e));result["status"]="not-run" if not result["checks"] else "fail"
    (a.out/"smoke.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8");print(json.dumps(result,ensure_ascii=False,indent=2));return 0 if result["status"]=="pass" else 1
if __name__=="__main__":sys.exit(main())
