import * as vscode from 'vscode';
import { convertToImage } from './codeToImage';

export function activate(context: vscode.ExtensionContext) {
  console.log('Code to Image extension is now active');

  // 注册命令
  let disposable = vscode.commands.registerCommand('code2image.convertToImage', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('No active editor found');
      return;
    }

    const selection = editor.selection;
    if (selection.isEmpty) {
      vscode.window.showErrorMessage('No code selected');
      return;
    }

    const selectedText = editor.document.getText(selection);
    const languageId = editor.document.languageId;
    
    try {
      vscode.window.showInformationMessage('Converting code to image...');
      await convertToImage(selectedText, languageId);
      vscode.window.showInformationMessage('Code image copied to clipboard!');
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to convert code to image: ${error}`);
    }
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}