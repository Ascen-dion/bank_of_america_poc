# Test Assist — VS Code Extension

An AI-powered test case generator built as a VS Code extension. It uses **GitHub Copilot's built-in LLM** (`vscode.lm` API) — no external API keys required.

---

## Features

- Generate test cases from **User Story Acceptance Criteria** or a **Requirements Document**
- Supports two output formats:
  - **Gherkin** — `.feature` file (BDD / Cucumber style)
  - **Octane** — `.csv` file compatible with Micro Focus ALM Octane
- Choose from multiple **LLM models** (Claude Sonnet, Claude Opus, GPT-4o, etc.) powered by Copilot
- **Custom Prompt** presets to focus on Security, Performance, Regression, Smoke, or Integration scenarios
- **Refine** field for additional context to enrich test generation
- Automatic **Test Summary** table showing Positive, Negative, and Edge test counts
- One-click **Open Generated File** button to open the output directly

---

## Prerequisites

| Requirement | Version |
|---|---|
| VS Code | 1.90 or higher |
| Node.js | 18 or higher |
| GitHub Copilot | Active subscription + signed in |

---

## Getting Started

### 1. Clone / Open the project

```
File › Open Folder → select the `boa` folder
```

### 2. Install dependencies

```bash
npm install
```

### 3. Compile

```bash
npm run compile
```

### 4. Launch the Extension

Press **F5** in VS Code.  
This opens a new **Extension Development Host** window with the extension loaded.

### 5. Open the UI

In the Extension Development Host window:

```
Ctrl + Shift + P  →  Test Assist: Open Panel
```

---

## Using the Tool

| Field | Description |
|---|---|
| **AIT / AIT Name** | Application Integration Testing number and name |
| **User Story ID** | Jira/ALM story ID (e.g. `GBSZEUS-4702`) |
| **Requirements Document** | Browse and attach a `.txt`, `.md`, `.pdf`, or `.docx` file |
| **User Story Acceptance Criteria** | Paste acceptance criteria text directly |
| **Custom Prompt** | Select a preset focus area for the generated tests |
| **Select LLM** | Choose which Copilot model to use |
| **Select Test Format** | Gherkin (`.feature`) or Octane (`.csv`) |
| **Refine** | Extra context to improve or narrow test generation |

Click **Test Case Generator** to generate. Results are saved to:

```
~/AI/tool/reports/<format>/<UserStoryID>_<format>_output_<timestamp>.<ext>
```

---

## Project Structure

```
boa/
├── src/
│   ├── extension.ts      # Extension activation, command registration, LLM orchestration
│   └── webview.ts        # Webview HTML/CSS/JS UI
├── out/                  # Compiled JavaScript (auto-generated)
├── .vscode/
│   ├── launch.json       # F5 Extension Host debug config
│   └── tasks.json        # Default build task (npm compile)
├── package.json
└── tsconfig.json
```

---

## Output Format Details

### Gherkin (`.feature`)

```gherkin
Feature: Login functionality
  Scenario: Valid user login
    Given the user is on the login page
    When they enter valid credentials
    Then they should be redirected to the dashboard
```

### Octane (`.csv`)

```
ID,Type,Name,Description,Steps,Expected Results,Test Type
1,Functional,Valid Login,...,...,...,Positive Test
```

---

## Development

| Command | Description |
|---|---|
| `npm run compile` | One-time TypeScript build |
| `npm run watch` | Watch mode — auto-recompile on save |
| **F5** | Launch Extension Development Host |

---

## How the LLM Integration Works

The extension uses the `vscode.lm` API — GitHub Copilot's native language model interface:

```ts
const models = await vscode.lm.selectChatModels({ family: 'claude-sonnet' });
const response = await model.sendRequest(messages, {}, cancellationToken);
```

No API keys, no network configuration — it runs entirely through your active Copilot session.

---

## Troubleshooting

| Issue | Fix |
|---|---|
| "No Copilot language model available" | Sign in to GitHub Copilot in VS Code |
| F5 opens Chrome instead of Extension Host | Ensure `.vscode/launch.json` uses `"type": "extensionHost"` |
| UI doesn't open | Run `npm run compile` first, then press F5 |
| Output file not found | Check `~/AI/tool/reports/` in your user home directory |
