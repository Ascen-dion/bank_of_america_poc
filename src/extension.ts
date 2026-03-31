import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { getWebviewContent } from './webview';

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('testAssist.open', () => {
      TestAssistPanel.createOrShow(context);
    })
  );
}

export function deactivate() {}

class TestAssistPanel {
  static currentPanel: TestAssistPanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private readonly _context: vscode.ExtensionContext;
  private _disposables: vscode.Disposable[] = [];

  static createOrShow(context: vscode.ExtensionContext) {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined;

    if (TestAssistPanel.currentPanel) {
      TestAssistPanel.currentPanel._panel.reveal(column);
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      'testAssist',
      'Test Assist UI',
      column || vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
      }
    );

    TestAssistPanel.currentPanel = new TestAssistPanel(panel, context);
  }

  private constructor(panel: vscode.WebviewPanel, context: vscode.ExtensionContext) {
    this._panel = panel;
    this._context = context;
    this._panel.webview.html = getWebviewContent();

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    this._panel.webview.onDidReceiveMessage(
      async (message) => {
        switch (message.command) {
          case 'browseFile': {
            const uris = await vscode.window.showOpenDialog({
              canSelectMany: false,
              filters: { Documents: ['pdf', 'txt', 'docx', 'md'] },
              title: 'Select Requirements Document',
            });
            if (uris && uris.length > 0) {
              this._panel.webview.postMessage({
                command: 'fileSelected',
                path: uris[0].fsPath,
                name: path.basename(uris[0].fsPath),
              });
            }
            break;
          }

          case 'generateTests': {
            await this._handleGenerate(message);
            break;
          }

          case 'openFile': {
            const uri = vscode.Uri.file(message.path);
            await vscode.env.openExternal(uri);
            break;
          }
        }
      },
      null,
      this._disposables
    );
  }

  private async _handleGenerate(message: {
    aitNumber: string;
    aitName: string;
    userStoryId: string;
    requirementsPath: string;
    acceptanceCriteria: string;
    customPrompt: string;
    llmId: string;
    testFormat: 'gherkin' | 'octane';
    refine: string;
  }) {
    try {
      // Build context from file if provided
      let requirementsContent = '';
      if (message.requirementsPath) {
        try {
          requirementsContent = fs.readFileSync(message.requirementsPath, 'utf-8');
        } catch {
          requirementsContent = '';
        }
      }

      const systemPrompt = buildSystemPrompt(message.testFormat);
      const userPrompt = buildUserPrompt(message, requirementsContent);

      // Select model – try the requested one, fallback gracefully
      let model: vscode.LanguageModelChat | undefined;
      const models = await vscode.lm.selectChatModels({ family: message.llmId });
      if (models.length > 0) {
        model = models[0];
      } else {
        const fallback = await vscode.lm.selectChatModels();
        if (fallback.length === 0) {
          vscode.window.showErrorMessage('No Copilot language model available. Please sign in to GitHub Copilot.');
          this._panel.webview.postMessage({ command: 'generateError', error: 'No LLM available.' });
          return;
        }
        model = fallback[0];
      }

      const chatMessages = [
        vscode.LanguageModelChatMessage.User(systemPrompt + '\n\n' + userPrompt),
      ];

      const response = await model.sendRequest(chatMessages, {}, new vscode.CancellationTokenSource().token);

      let fullText = '';
      for await (const chunk of response.text) {
        fullText += chunk;
      }

      // Parse the structured response
      const parsed = parseTestCases(fullText, message.testFormat);

      // Write output file
      const reportsDir = path.join(os.homedir(), 'AI', 'tool', 'reports', message.testFormat);
      fs.mkdirSync(reportsDir, { recursive: true });

      const timestamp = new Date()
        .toISOString()
        .replace(/[-T:.Z]/g, '')
        .slice(0, 15);
      const fileName = `${message.userStoryId}_${message.testFormat}_output_${timestamp}.${message.testFormat === 'octane' ? 'csv' : 'feature'}`;
      const outputPath = path.join(reportsDir, fileName);

      fs.writeFileSync(outputPath, parsed.fileContent, 'utf-8');

      this._panel.webview.postMessage({
        command: 'generateDone',
        outputPath,
        summary: parsed.summary,
        rawText: fullText,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      vscode.window.showErrorMessage(`Test Assist error: ${errMsg}`);
      this._panel.webview.postMessage({ command: 'generateError', error: errMsg });
    }
  }

  dispose() {
    TestAssistPanel.currentPanel = undefined;
    this._panel.dispose();
    for (const d of this._disposables) {
      d.dispose();
    }
    this._disposables = [];
  }
}

// ---------------------------------------------------------------------------
// Prompt builders
// ---------------------------------------------------------------------------

function buildSystemPrompt(format: 'gherkin' | 'octane'): string {
  if (format === 'gherkin') {
    return `You are an expert QA engineer. Generate BDD test cases in Gherkin format (.feature file).
Structure your response as valid Gherkin with Feature, Scenario, Given/When/Then steps.
After the feature file content, append a JSON block like:
SUMMARY_JSON:{"positive":N,"negative":N,"edge":N}`;
  }
  return `You are an expert QA engineer. Generate test cases in Micro Focus ALM Octane CSV format.
The CSV must have columns: ID,Type,Name,Description,Steps,Expected Results,Test Type
Test Types can be: Positive Test, Negative Test, Edge Test
After the CSV, append a JSON block like:
SUMMARY_JSON:{"positive":N,"negative":N,"edge":N}`;
}

function buildUserPrompt(
  msg: {
    aitNumber: string;
    aitName: string;
    userStoryId: string;
    acceptanceCriteria: string;
    customPrompt: string;
    refine: string;
  },
  requirementsContent: string
): string {
  const parts: string[] = [];
  if (msg.aitNumber) { parts.push(`AIT Number: ${msg.aitNumber}`); }
  if (msg.aitName) { parts.push(`AIT Name: ${msg.aitName}`); }
  if (msg.userStoryId) { parts.push(`User Story ID: ${msg.userStoryId}`); }
  if (msg.acceptanceCriteria) { parts.push(`Acceptance Criteria:\n${msg.acceptanceCriteria}`); }
  if (requirementsContent) { parts.push(`Requirements Document Content:\n${requirementsContent.slice(0, 8000)}`); }
  if (msg.customPrompt) { parts.push(`Custom Instructions: ${msg.customPrompt}`); }
  if (msg.refine) { parts.push(`Additional Context / Refinement: ${msg.refine}`); }
  return parts.join('\n\n');
}

// ---------------------------------------------------------------------------
// Response parser
// ---------------------------------------------------------------------------

function parseTestCases(
  raw: string,
  format: 'gherkin' | 'octane'
): { fileContent: string; summary: { positive: number; negative: number; edge: number } } {
  const summaryMatch = raw.match(/SUMMARY_JSON:\s*(\{[^}]+\})/);
  let summary = { positive: 0, negative: 0, edge: 0 };
  if (summaryMatch) {
    try {
      const parsed = JSON.parse(summaryMatch[1]);
      summary = {
        positive: Number(parsed.positive) || 0,
        negative: Number(parsed.negative) || 0,
        edge: Number(parsed.edge) || 0,
      };
    } catch { /* use defaults */ }
  }

  // Strip SUMMARY_JSON line from file content
  const fileContent = raw.replace(/SUMMARY_JSON:.*$/m, '').trim();

  if (format === 'octane' && !fileContent.startsWith('ID,')) {
    // Wrap in minimal CSV header if LLM omitted it
    return {
      fileContent: 'ID,Type,Name,Description,Steps,Expected Results,Test Type\n' + fileContent,
      summary,
    };
  }

  return { fileContent, summary };
}
