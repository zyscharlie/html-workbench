# HTML Workbench privacy

HTML Workbench is a set of instructions and local utilities for coding agents. The publisher operates no data collection service for this package. The skill does not require a publisher account.

## Using a workbench

Your coding agent may process the task, files and messages you choose to give it under the host's own settings and data practices. Review those settings before sharing confidential material. A workbench generated for you can have its own network, storage and export behavior. Ask for a self-contained offline tool when that matters.

The included translation example uses fictional text. It saves progress and the chosen layout in local browser storage. Export creates a JSON file on your computer. Browser storage may be cleared. Keep a separate export of work you want to retain.

## Optional personal launcher

Opening an HTML file directly leaves the suggestion helper inactive. The separate launcher opens trusted pages in an offline Chromium profile. It counts a fixed set of named actions, adjacent pairs and cumulative active time. These summaries can reveal work habits. The feedback helper does not record entered text, annotations, queries, keystrokes, audio or screen contents. The workbench itself may store your work separately in its browser profile.

The launcher uses a local folder under `~/.local/state/html-workbench` by default. It separates data by the file path and version. It stops collecting upon producing a batch of suggestions. An attached process can receive the suggested changes, supporting action names, counts and a build identifier. These can appear in local console output. The helper never starts a model session or uploads a report. An agent that reads a report may send session context to its provider. Only allow an agent to read it if that fits your privacy requirements.

Select **Pause** to suspend counting. Use **Erase & stop** in the workbench settings to clear current-version counts and suggestions and disable further counting for that version. This leaves saved work intact. The CLI also supports `node scripts/personal.cjs clear /path/to/file.html` from the skill directory after closing the personal window. Prior versions, normal exports, terminal history and information already received by another process are separate. To remove all local launcher data, first export drafts, close personal windows and remove the data folder, including its browser profiles. This will delete unexported work stored in those profiles.

For support, use [GitHub Issues](https://github.com/zyscharlie/html-workbench/issues). Issues are public. Please use synthetic examples.
