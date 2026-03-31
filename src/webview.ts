export function getWebviewContent(): string {
  return /* html */ `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Test Assist</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #f0f2f5;
    padding: 24px;
    color: #1a1a2e;
  }
  .card {
    background: #fff;
    border-radius: 10px;
    padding: 28px 32px;
    max-width: 860px;
    margin: 0 auto;
    box-shadow: 0 2px 12px rgba(0,0,0,0.10);
  }
  h1 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #1a5cb8;
    margin-bottom: 24px;
  }
  .form-row {
    display: flex;
    gap: 12px;
    margin-bottom: 14px;
    align-items: center;
    flex-wrap: wrap;
  }
  .form-row label {
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: .04em;
    color: #444;
    min-width: 190px;
    text-transform: uppercase;
  }
  .form-row .inputs {
    display: flex;
    gap: 8px;
    flex: 1;
    flex-wrap: wrap;
  }
  input[type="text"], textarea, select {
    border: 1px solid #cdd3de;
    border-radius: 5px;
    padding: 7px 10px;
    font-size: 0.88rem;
    color: #222;
    background: #fff;
    outline: none;
    transition: border-color 0.15s;
  }
  input[type="text"]:focus, textarea:focus, select:focus {
    border-color: #1a5cb8;
  }
  input[type="text"] { height: 34px; }
  .input-full { width: 100%; }
  .input-half { flex: 1; min-width: 120px; }
  textarea {
    width: 100%;
    resize: vertical;
    min-height: 80px;
    line-height: 1.5;
  }
  select { height: 34px; width: 100%; cursor: pointer; }
  .browse-row { display: flex; gap: 8px; flex: 1; align-items: center; }
  .browse-row input { flex: 1; background: #f5f7fa; }
  .btn {
    border: none;
    border-radius: 5px;
    padding: 7px 18px;
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, opacity 0.15s;
  }
  .btn-primary { background: #1a5cb8; color: #fff; }
  .btn-primary:hover { background: #154d9e; }
  .btn-secondary { background: #1a5cb8; color: #fff; }
  .btn-secondary:hover { background: #154d9e; }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; }

  .format-refine-row {
    display: flex;
    gap: 20px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .format-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 200px;
  }
  .format-block label.section-label {
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: .04em;
    color: #444;
    text-transform: uppercase;
  }
  .radio-group { display: flex; gap: 18px; align-items: center; margin-top: 2px; }
  .radio-group label { font-size: 0.88rem; font-weight: 400; letter-spacing: 0; text-transform: none; min-width: unset; display: flex; gap: 5px; align-items: center; cursor: pointer; }
  .refine-block { flex: 1; display: flex; flex-direction: column; gap: 8px; min-width: 200px; }
  .refine-block label {
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: .04em;
    color: #444;
    text-transform: uppercase;
  }

  .action-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 12px 0 8px;
    flex-wrap: wrap;
  }
  .output-link {
    font-size: 0.82rem;
    color: #555;
    word-break: break-all;
    flex: 1;
  }
  .output-link a { color: #1a5cb8; text-decoration: underline; cursor: pointer; }

  /* Summary table */
  .summary-section { margin-top: 20px; }
  .summary-section h3 {
    font-size: 0.85rem;
    font-weight: 700;
    letter-spacing: .05em;
    text-transform: uppercase;
    color: #444;
    margin-bottom: 10px;
  }
  table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
  thead tr { background: #f5f7fa; }
  th, td { padding: 9px 14px; text-align: left; border-bottom: 1px solid #eaedf2; }
  th { font-weight: 700; color: #333; }
  .total-row { font-weight: 700; }
  tbody tr:last-child td { border-bottom: none; }

  /* Loading spinner */
  .spinner { display: none; align-items: center; gap: 8px; font-size: 0.88rem; color: #1a5cb8; }
  .spinner.active { display: flex; }
  .spin {
    width: 18px; height: 18px;
    border: 3px solid #cdd3de;
    border-top-color: #1a5cb8;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .error-msg { color: #c0392b; font-size: 0.85rem; margin-top: 8px; display: none; }
  .error-msg.active { display: block; }
</style>
</head>
<body>
<div class="card">
  <h1>Test Assist</h1>

  <!-- AIT -->
  <div class="form-row">
    <label>AIT / AIT NAME :</label>
    <div class="inputs">
      <input type="text" id="aitNumber" class="input-half" placeholder="Enter AIT #"/>
      <input type="text" id="aitName"   class="input-half" placeholder="Enter AIT Name"/>
    </div>
  </div>

  <!-- User Story ID -->
  <div class="form-row">
    <label>USER STORY ID :</label>
    <div class="inputs">
      <input type="text" id="userStoryId" class="input-full" placeholder="e.g. GBSZEUS-4702"/>
    </div>
  </div>

  <!-- Requirements Document -->
  <div class="form-row">
    <label>REQUIREMENTS DOCUMENT :</label>
    <div class="inputs">
      <div class="browse-row">
        <input type="text" id="requirementsPath" readonly placeholder="No file selected"/>
        <button class="btn btn-primary" id="browseBtn">Browse</button>
      </div>
    </div>
  </div>

  <!-- Acceptance Criteria -->
  <div class="form-row" style="align-items:flex-start">
    <label style="padding-top:6px">USER STORY ACCEPTANCE CRITERIA :</label>
    <div class="inputs">
      <textarea id="acceptanceCriteria" placeholder="Provide the User Story Acceptance Criteria as text input"></textarea>
    </div>
  </div>

  <!-- Custom Prompt -->
  <div class="form-row">
    <label>CUSTOM PROMPT :</label>
    <div class="inputs">
      <select id="customPrompt">
        <option value="">Please Enter the AIT number.</option>
        <option value="focus_security">Focus on Security scenarios</option>
        <option value="focus_performance">Focus on Performance scenarios</option>
        <option value="focus_integration">Focus on Integration scenarios</option>
        <option value="focus_regression">Focus on Regression scenarios</option>
        <option value="focus_smoke">Focus on Smoke/Sanity scenarios</option>
      </select>
    </div>
  </div>

  <!-- LLM Selection -->
  <div class="form-row">
    <label>SELECT LLM :</label>
    <div class="inputs">
      <select id="llmSelect">
        <option value="claude-sonnet">Claude Sonnet 4.6</option>
        <option value="claude-opus">Claude Opus 4.6</option>
        <option value="gpt-4o">GPT-4o</option>
        <option value="gpt-4">GPT-4</option>
        <option value="copilot">GitHub Copilot (default)</option>
      </select>
    </div>
  </div>

  <!-- Format + Refine -->
  <div class="format-refine-row">
    <div class="format-block">
      <label class="section-label">SELECT TEST FORMAT :</label>
      <div class="radio-group">
        <label><input type="radio" name="testFormat" value="gherkin"/> Gherkin</label>
        <label><input type="radio" name="testFormat" value="octane" checked/> Octane</label>
      </div>
      <div style="margin-top:10px">
        <button class="btn btn-primary" id="generateBtn">Test Case Generator</button>
      </div>
    </div>
    <div class="refine-block">
      <label>REFINE</label>
      <textarea id="refineText" placeholder="Provide additional context for enriching the test case generation." style="min-height:90px"></textarea>
    </div>
  </div>

  <!-- Output link + open button -->
  <div class="action-row" id="outputRow" style="display:none">
    <span class="output-link" id="outputLink"></span>
    <button class="btn btn-secondary" id="openFileBtn">Open Generated File</button>
  </div>

  <!-- Spinner -->
  <div class="spinner" id="spinner">
    <div class="spin"></div>
    <span>Generating test cases via Copilot LLM…</span>
  </div>

  <!-- Error -->
  <div class="error-msg" id="errorMsg"></div>

  <!-- Summary -->
  <div class="summary-section" id="summarySection" style="display:none">
    <h3>Test Summary</h3>
    <table>
      <thead>
        <tr><th>Category</th><th>Test Scenario Count</th><th>Test Case Count</th></tr>
      </thead>
      <tbody id="summaryBody"></tbody>
    </table>
  </div>
</div>

<script>
  const vscode = acquireVsCodeApi();
  let currentOutputPath = '';

  document.getElementById('browseBtn').addEventListener('click', () => {
    vscode.postMessage({ command: 'browseFile' });
  });

  document.getElementById('generateBtn').addEventListener('click', () => {
    const aitNumber = document.getElementById('aitNumber').value.trim();
    const aitName = document.getElementById('aitName').value.trim();
    const userStoryId = document.getElementById('userStoryId').value.trim();
    const requirementsPath = document.getElementById('requirementsPath').value.trim();
    const acceptanceCriteria = document.getElementById('acceptanceCriteria').value.trim();
    const customPrompt = document.getElementById('customPrompt').value;
    const llmId = document.getElementById('llmSelect').value;
    const testFormat = document.querySelector('input[name="testFormat"]:checked').value;
    const refine = document.getElementById('refineText').value.trim();

    if (!acceptanceCriteria && !requirementsPath) {
      showError('Please provide Acceptance Criteria or a Requirements Document.');
      return;
    }

    if (!userStoryId) {
      showError('Please enter a User Story ID.');
      return;
    }

    clearError();
    setLoading(true);

    vscode.postMessage({
      command: 'generateTests',
      aitNumber, aitName, userStoryId, requirementsPath,
      acceptanceCriteria, customPrompt, llmId, testFormat, refine
    });
  });

  document.getElementById('openFileBtn').addEventListener('click', () => {
    if (currentOutputPath) {
      vscode.postMessage({ command: 'openFile', path: currentOutputPath });
    }
  });

  window.addEventListener('message', (event) => {
    const msg = event.data;
    switch (msg.command) {
      case 'fileSelected':
        document.getElementById('requirementsPath').value = msg.path;
        document.getElementById('requirementsPath').title = msg.path;
        break;

      case 'generateDone':
        setLoading(false);
        currentOutputPath = msg.outputPath;
        const outputRow = document.getElementById('outputRow');
        outputRow.style.display = 'flex';
        document.getElementById('outputLink').innerHTML =
          '<a id="outputAnchor">' + escHtml(msg.outputPath) + '</a>';
        document.getElementById('outputAnchor').addEventListener('click', () => {
          vscode.postMessage({ command: 'openFile', path: currentOutputPath });
        });
        renderSummary(msg.summary);
        break;

      case 'generateError':
        setLoading(false);
        showError(msg.error);
        break;
    }
  });

  function setLoading(on) {
    document.getElementById('spinner').classList.toggle('active', on);
    document.getElementById('generateBtn').disabled = on;
    if (on) {
      document.getElementById('outputRow').style.display = 'none';
      document.getElementById('summarySection').style.display = 'none';
    }
  }

  function showError(msg) {
    const el = document.getElementById('errorMsg');
    el.textContent = msg;
    el.classList.add('active');
  }

  function clearError() {
    const el = document.getElementById('errorMsg');
    el.textContent = '';
    el.classList.remove('active');
  }

  function renderSummary(summary) {
    const tbody = document.getElementById('summaryBody');
    const total = summary.positive + summary.negative + summary.edge;
    tbody.innerHTML = \`
      <tr><td>Positive Test</td><td>\${summary.positive}</td><td>\${summary.positive}</td></tr>
      <tr><td>Negative Test</td><td>\${summary.negative}</td><td>\${summary.negative}</td></tr>
      <tr><td>Edge Test</td><td>\${summary.edge}</td><td>\${summary.edge}</td></tr>
      <tr class="total-row"><td>Totals</td><td>\${total}</td><td>\${total}</td></tr>
    \`;
    document.getElementById('summarySection').style.display = 'block';
  }

  function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
</script>
</body>
</html>`;
}
