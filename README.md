# HTML Workbench

**Give a repetitive task its own interface.** Tell your coding agent what you need to review and what the finished file should look like. Get a small browser tool with the controls you use most, a way to pick up where you left off, and an export that fits your existing workflow.

[Download the offline example](https://github.com/zyscharlie/html-workbench/releases/download/v2.2.0/review.html) · [Release packages](https://github.com/zyscharlie/html-workbench/releases/tag/v2.2.0) · [Install](#install) · [How personal suggestions work](#personal-suggestions) · [Privacy](PRIVACY.md)

![A translation reviewer with a progress strip, English and Chinese panels, Undo, Revise, Accept and JSON export](examples/review.png)

*Can you spot the wrong direction on line five?* Download [review.html](examples/review.html) using GitHub’s download button and open it in a browser. Press **A** to accept, **R** to flag a revision or **Z** to undo. Stack the panels, reload, then export. Your decisions travel in the JSON. Your layout stays in the browser. The eight sample announcements are fictional and include deliberate translation mistakes.

## What would you build?

| Your task | Ask your agent |
| --- | --- |
| Translation review | “Show the source and translation together. Give me one key for each decision and keep every row ID.” |
| Audio annotation | “Put the waveform above the transcript. Let me replay the last two seconds and edit speaker labels without shifting timestamps.” |
| Data cleanup | “Show me where these CSVs disagree. Let me filter by column, undo a choice and export just the flagged rows.” |
| Image inspection | “Give me a magnifier and a keyboard shortcut for the previous image. Keep coordinates in original pixels.” |

HTML Workbench is a skill for coding agents. It guides the agent through building and testing a tool around your files. Ask for a different layout later and it checks the same task against the same output format. Existing apps need an accessible, authorized way to change their interface.

## Install

Choose one route. The agent needs access to a workspace where it can create files. Once built, a standalone offline page works without a running agent.

### Codex

Use a Codex version with plugin marketplaces.

```sh
codex plugin marketplace add zyscharlie/html-workbench
codex plugin add html-workbench@html-workbench-tools
```

Start a new session and try **$html-workbench** followed by a task from the table. To remove it, run `codex plugin remove html-workbench@html-workbench-tools`, then `codex plugin marketplace remove html-workbench-tools`.

### DeepSeek Harness

In a profile with skills enabled, install from GitHub and restart the profile. Replace `web` with your profile name.

```sh
dsh plugin --profile web add git+https://github.com/zyscharlie/html-workbench.git
```

The bundle registers the `html-workbench` skill. It adds no always-running process. To remove it, run `dsh plugin --profile web remove dsh-html-workbench`.

If your version supports **Custom plugin indexes**, enable it under **Plugins**, open **Discover → Add index source**, then paste the [index URL](https://raw.githubusercontent.com/zyscharlie/html-workbench/main/index.json). Check the source and revision before installing.

### Other agents

Unzip the [standalone skill](https://github.com/zyscharlie/html-workbench/releases/download/v2.2.0/html-workbench-skill-2.2.0.zip) or copy [the html-workbench skill folder](plugins/html-workbench/skills/html-workbench) into the agent's skills directory. It contains the guides, scripts and assets used by the skill. The detailed reference guides are in Chinese. Ask for your interface in the language you prefer.

## Personal suggestions

When a task lends itself to repeated offline use, your agent can create a separate personal launcher. Use it to count selected actions on your computer. Open the HTML directly to skip collection. These two modes have separate browser storage, so export work before switching.

For example, if you repeatedly rewind and press play, the launcher might suggest a **play with context** button. Suggestions use simple local rules. The first batch requires at least five active minutes, 25 marked actions and a recurring pattern. It contains up to three suggestions. There may be none.

A listening local agent can receive a batch immediately. If the agent is closed, the suggestions wait locally for the next visit to the same file and version. You can also read them in settings, pause counting or erase the counters. You choose whether any change gets made.

Personal mode requires Node.js and Playwright with Chromium. It is suitable for trusted offline pages. The regular HTML has no launcher dependency. [See how the feedback works](PRIVACY.md).

## Test the packages

With Node.js 22.13+, npm and Python 3.9+, run these commands from the repository root.

```sh
npm test
python3 -B plugins/html-workbench/skills/html-workbench/tests/test_package.py
python3 -B checks/build.py
```

The build creates a standalone skill ZIP, a skills-only Codex plugin ZIP and a DSH tarball in `dist/`. With Playwright Chromium installed, run `node checks/demo.cjs` and `node plugins/html-workbench/skills/html-workbench/tests/test_personal_browser.cjs`. With Codex CLI and a local DSH installation, point `DSH_CONTROL_HOME` at the project containing DSH's node_modules and run `node checks/hosts.mjs`.

[Report an issue](https://github.com/zyscharlie/html-workbench/issues) with a small fictional example. Keep private files out of bug reports.
