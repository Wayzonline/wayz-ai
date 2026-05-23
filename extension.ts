import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  const command = vscode.commands.registerCommand('ai-assistant.generate', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage("No active editor found!");
      return;
    }

    const selection = editor.selection;
    const text = editor.document.getText(selection);
    const prompt = `Prompt: ${text}`;

    // Get settings from VS Code config
    const settings = vscode.workspace.getConfiguration('ai-assistant');
    const modelEndpoint = settings.get<string>('modelEndpoint');
    const apiKey = settings.get<string>('apiKey');
    const maxContextTokens = settings.get<number>('maxContextTokens') || 2048;
    const maxResponseTokens = settings.get<number>('maxResponseTokens') || 512;
    const temperature = settings.get<number>('temperature') || 0.7;
    const formatting = settings.get<string>('formatting') || 'code-block';

    // Add API key to headers
    const response = await fetch(modelEndpoint!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        prompt,
        max_context_tokens: maxContextTokens,
        max_response_tokens: maxResponseTokens,
        temperature: temperature,
        formatting: formatting
      }),
    });

    const result = await response.json();
    const aiResponse = result.response;

    // Format the response
    if (formatting === 'code-block') {
      const formatted = `\`\$\${aiResponse}\n\n`;
      vscode.window.showInformationMessage(formatted);
    } else {
      vscode.window.showInformationMessage(aiResponse);
    }
  });

  context.subscriptions.push(command);
}