# 运行与验收

- `node tests/test_core.cjs`：纯 JS 基础模块单元测试；不是成品测试。
- `python scripts/validate_contract.py contract.json`：结构校验。
- `python -m pip install playwright`、`python -m playwright install chromium`（仅在允许安装时）；`python scripts/browser_check.py report.html --out qa`（工作台加 `--no-print`）。结果、截图、打印文件在 qa；人工/agent 实际检查截图与数据，勿将 smoke 当完整验收。
- 任务专用测试从 `evals/evals.json` 的断言与 `fixtures/` 的已知结果出发。按实际 UI 选择 role/name 或稳定 testid，使用 `page.expect_download()` 保存并解析导出，`page.reload()` 后再验证状态；不同浏览器/路径另测，不假定 file:// 行为一致。

推荐适配器示例（替换选择器和结果字段；并非可直接验证所有成品）：

```python
# with sync_playwright() as pw: ... context/new_page ...
page.goto(html_path.resolve().as_uri())
# Workbench: capture stable current item, submit then reload and compare actual data.
item_id = page.get_by_test_id('current-item').get_attribute('data-item-id')
page.get_by_role('button', name='A 好', exact=True).click()
page.reload()
with page.expect_download() as info:
    page.get_by_role('button', name='导出判断', exact=True).click()
export = json.loads(Path(info.value.path()).read_text(encoding='utf-8'))
assert any(row['id']==item_id and row['choice']=='A' for row in export['items'])
# Report: filter by known category, assert visible count and parsed download IDs;
# independently calculate expected metrics from fixtures, not the rendered output.
```

必须增加任务特定边界测试与结果记录。使用临时浏览器 context 和测试数据，避免修改真实标注。无环境则 not-run，说明原因。`evals/fixtures/expected.json` 给出固定计算结果，回归数据均为合成数据。

可选 `--executable /path/to/chromium` 使用现有 Chromium。 smoke 只检查初始页面，交互中触发的请求/错误须由任务测试检查。`python tests/test_package.py` 验证固定数据、链接路径、样式选择和契约校验。

`python tests/test_browser_fixture.py --executable /path/to/chromium` 验证微型核心集成 fixture；不是实际成品验收。

## v2.2 本机反馈

- `node tests/test_advice.cjs` 验证有效时间、空闲、暂停、清除、六类操作、单次投递、分版本和启动器检查。
- `node tests/test_personal_browser.cjs` 使用临时浏览器配置与模拟计时，检查普通 HTML 无采集、实际交互、重启、独立进程接收、离线、擦除与导出文件。需要 Node Playwright 和 Chromium。
- 不要让测试事件进入用户的收件箱。新工作台用临时 WORKBENCH_HOME 检查自己的标记，另做原有任务契约验收。
