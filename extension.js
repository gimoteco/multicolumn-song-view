const vscode = require('vscode');

/** @param {vscode.ExtensionContext} context */
function activate(context) {
  const panels = new Map();

  const openCommand = vscode.commands.registerCommand('multicolumnView.open', () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showInformationMessage('Open a text document first.');
      return;
    }

    const document = editor.document;
    const key = document.uri.toString();
    const existing = panels.get(key);
    if (existing) {
      existing.reveal(vscode.ViewColumn.Beside);
      existing.webview.postMessage({ type: 'content', text: document.getText() });
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      'multicolumnView',
      `Columns: ${document.fileName.split(/[\\/]/).pop() || 'Untitled'}`,
      { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
      { enableScripts: true, retainContextWhenHidden: true }
    );

    panels.set(key, panel);
    panel.webview.html = renderHtml(panel.webview, document);
    panel.onDidDispose(() => panels.delete(key), null, context.subscriptions);
  });

  const changeSubscription = vscode.workspace.onDidChangeTextDocument(({ document }) => {
    const panel = panels.get(document.uri.toString());
    panel?.webview.postMessage({ type: 'content', text: document.getText() });
  });

  const configSubscription = vscode.workspace.onDidChangeConfiguration((event) => {
    if (!event.affectsConfiguration('multicolumnView')) return;
    for (const panel of panels.values()) {
      panel.webview.postMessage({ type: 'settings', ...getSettings() });
    }
  });

  context.subscriptions.push(openCommand, changeSubscription, configSubscription);
}

function getSettings() {
  const config = vscode.workspace.getConfiguration('multicolumnView');
  return {
    columnWidth: config.get('columnWidth', 420),
    columnGap: config.get('columnGap', 32),
    fontSize: config.get('fontSize', 14)
  };
}

/**
 * @param {vscode.Webview} webview
 * @param {vscode.TextDocument} document
 */
function renderHtml(webview, document) {
  const nonce = createNonce();
  const settings = getSettings();
  const content = JSON.stringify(document.getText()).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'nonce-${nonce}'; script-src 'nonce-${nonce}';">
  <style nonce="${nonce}">
    :root {
      --column-width: ${settings.columnWidth}px;
      --column-gap: ${settings.columnGap}px;
      --font-size: ${settings.fontSize}px;
    }
    * { box-sizing: border-box; }
    html, body { height: 100%; }
    body {
      margin: 0;
      color: var(--vscode-editor-foreground);
      background: var(--vscode-editor-background);
      overflow: hidden;
    }
    .toolbar {
      height: 42px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 6px 12px;
      border-bottom: 1px solid var(--vscode-panel-border);
      color: var(--vscode-descriptionForeground);
      font: 12px var(--vscode-font-family);
    }
    .toolbar label { display: flex; align-items: center; gap: 6px; }
    .toolbar input { width: 92px; }
    .value { min-width: 40px; font-variant-numeric: tabular-nums; }
    .viewport {
      height: calc(100vh - 42px);
      overflow-x: auto;
      overflow-y: hidden;
      padding: 20px 24px 28px;
    }
    #document {
      height: calc(100vh - 90px);
      width: 100%;
      column-width: var(--column-width);
      column-gap: var(--column-gap);
      column-fill: auto;
      column-rule: 1px solid var(--vscode-panel-border);
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      tab-size: 4;
      font: var(--font-size)/1.55 var(--vscode-editor-font-family);
    }
    .empty { color: var(--vscode-descriptionForeground); font-style: italic; }
  </style>
</head>
<body>
  <div class="toolbar">
    <label>Column
      <input id="columnWidth" type="range" min="180" max="1000" step="10" value="${settings.columnWidth}">
      <span class="value" id="columnWidthValue">${settings.columnWidth}px</span>
    </label>
    <label>Gap
      <input id="columnGap" type="range" min="0" max="200" step="4" value="${settings.columnGap}">
      <span class="value" id="columnGapValue">${settings.columnGap}px</span>
    </label>
    <label>Font
      <input id="fontSize" type="range" min="8" max="40" step="1" value="${settings.fontSize}">
      <span class="value" id="fontSizeValue">${settings.fontSize}px</span>
    </label>
  </div>
  <main class="viewport"><div id="document"></div></main>
  <script nonce="${nonce}">
    const root = document.documentElement;
    const output = document.getElementById('document');

    function setContent(text) {
      output.textContent = text || 'This document is empty.';
      output.classList.toggle('empty', !text);
    }

    function setSetting(name, value) {
      root.style.setProperty('--' + name.replace(/[A-Z]/g, m => '-' + m.toLowerCase()), value + 'px');
      const input = document.getElementById(name);
      const label = document.getElementById(name + 'Value');
      if (input) input.value = value;
      if (label) label.textContent = value + 'px';
    }

    for (const name of ['columnWidth', 'columnGap', 'fontSize']) {
      document.getElementById(name).addEventListener('input', event => {
        setSetting(name, Number(event.target.value));
      });
    }

    window.addEventListener('message', ({ data }) => {
      if (data.type === 'content') setContent(data.text);
      if (data.type === 'settings') {
        setSetting('columnWidth', data.columnWidth);
        setSetting('columnGap', data.columnGap);
        setSetting('fontSize', data.fontSize);
      }
    });

    setContent(${content});
  </script>
</body>
</html>`;
}

function createNonce() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length: 32 }, () => characters.charAt(Math.floor(Math.random() * characters.length))).join('');
}

function deactivate() {}

module.exports = { activate, deactivate };
