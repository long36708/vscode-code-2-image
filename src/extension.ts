import * as vscode from 'vscode';
import { convertToImage, saveImageToFile } from './codeToImage';

export function activate(context: vscode.ExtensionContext) {
  console.log('Code to Image extension is now active');

  // 注册转换为图片并复制到剪贴板的命令
  let convertToClipboard = vscode.commands.registerCommand('code2image.convertToImage', async () => {
    await handleConvertToImage(false);
  });

  // 注册转换为图片并保存到文件的命令
  let convertToFile = vscode.commands.registerCommand('code2image.saveToFile', async () => {
    await handleConvertToImage(true);
  });

  // 注册快速设置命令
  let quickSettings = vscode.commands.registerCommand('code2image.quickSettings', async () => {
    await showQuickSettings();
  });

  // 处理代码转图片的通用函数
  async function handleConvertToImage(saveToFile: boolean = false) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('没有找到活动的编辑器');
      return;
    }

    const selection = editor.selection;
    if (selection.isEmpty) {
      // 如果没有选中内容，询问用户是否转换整个文件
      const choice = await vscode.window.showQuickPick(
        ['转换整个文件', '取消'],
        { placeHolder: '没有选中代码，请选择操作' }
      );
      
      if (choice === '转换整个文件') {
        const fullText = editor.document.getText();
        if (fullText.trim() === '') {
          vscode.window.showErrorMessage('文件内容为空');
          return;
        }
        await processConversion(fullText, editor.document.languageId, saveToFile);
      }
      return;
    }

    const selectedText = editor.document.getText(selection);
    const languageId = editor.document.languageId;
    await processConversion(selectedText, languageId, saveToFile);
  }

  // 处理转换过程
  async function processConversion(code: string, languageId: string, saveToFile: boolean) {
    const progressOptions = {
      location: vscode.ProgressLocation.Notification,
      title: saveToFile ? "正在生成并保存图片..." : "正在生成图片...",
      cancellable: false
    };

    try {
      await vscode.window.withProgress(progressOptions, async (progress) => {
        progress.report({ increment: 30, message: "准备代码..." });
        
        if (saveToFile) {
          progress.report({ increment: 40, message: "生成图片..." });
          const savedPath = await saveImageToFile(code, languageId);
          progress.report({ increment: 30, message: "保存完成" });
          
          const choice = await vscode.window.showInformationMessage(
            `图片已保存到: ${savedPath}`,
            '打开文件夹',
            '复制路径'
          );
          
          if (choice === '打开文件夹') {
            vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(savedPath));
          } else if (choice === '复制路径') {
            vscode.env.clipboard.writeText(savedPath);
            vscode.window.showInformationMessage('路径已复制到剪贴板');
          }
        } else {
          progress.report({ increment: 40, message: "生成图片..." });
          await convertToImage(code, languageId);
          progress.report({ increment: 30, message: "复制到剪贴板" });
          
          vscode.window.showInformationMessage(
            '代码图片已复制到剪贴板！',
            '查看设置'
          ).then(choice => {
            if (choice === '查看设置') {
              vscode.commands.executeCommand('workbench.action.openSettings', 'code2image');
            }
          });
        }
      });
    } catch (error) {
      vscode.window.showErrorMessage(`转换失败: ${error}`);
      console.error('Code to Image Error:', error);
    }
  }

  // 快速设置面板
  async function showQuickSettings() {
    const config = vscode.workspace.getConfiguration('code2image');
    
    const items = [
      {
        label: '$(color-mode) 主题设置',
        description: `当前: ${config.get('theme', 'default')}`,
        action: 'theme'
      },
      {
        label: '$(text-size) 字体大小',
        description: `当前: ${config.get('fontSize', 18)}px`,
        action: 'fontSize'
      },
      {
        label: '$(zoom-in) 缩放比例',
        description: `当前: ${config.get('scale', 2)}x`,
        action: 'scale'
      },
      {
        label: '$(list-ordered) 显示行号',
        description: `当前: ${config.get('showLineNumbers', true) ? '开启' : '关闭'}`,
        action: 'lineNumbers'
      },
      {
        label: '$(settings) 打开完整设置',
        description: '在设置页面中查看所有选项',
        action: 'openSettings'
      }
    ];

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: '选择要修改的设置'
    });

    if (!selected) return;

    switch (selected.action) {
      case 'theme':
        const theme = await vscode.window.showQuickPick(
          ['default', 'dark', 'light'],
          { placeHolder: '选择主题' }
        );
        if (theme) {
          await config.update('theme', theme, vscode.ConfigurationTarget.Global);
          vscode.window.showInformationMessage(`主题已设置为: ${theme}`);
        }
        break;
      
      case 'fontSize':
        const fontSize = await vscode.window.showInputBox({
          prompt: '输入字体大小 (像素)',
          value: config.get('fontSize', 18).toString(),
          validateInput: (value) => {
            const num = parseInt(value);
            return (isNaN(num) || num < 8 || num > 72) ? '请输入8-72之间的数字' : null;
          }
        });
        if (fontSize) {
          await config.update('fontSize', parseInt(fontSize), vscode.ConfigurationTarget.Global);
          vscode.window.showInformationMessage(`字体大小已设置为: ${fontSize}px`);
        }
        break;
      
      case 'scale':
        const scale = await vscode.window.showQuickPick(
          ['1', '1.5', '2', '2.5', '3'],
          { placeHolder: '选择缩放比例' }
        );
        if (scale) {
          await config.update('scale', parseFloat(scale), vscode.ConfigurationTarget.Global);
          vscode.window.showInformationMessage(`缩放比例已设置为: ${scale}x`);
        }
        break;
      
      case 'lineNumbers':
        const showLineNumbers = !config.get('showLineNumbers', true);
        await config.update('showLineNumbers', showLineNumbers, vscode.ConfigurationTarget.Global);
        vscode.window.showInformationMessage(`行号显示已${showLineNumbers ? '开启' : '关闭'}`);
        break;
      
      case 'openSettings':
        vscode.commands.executeCommand('workbench.action.openSettings', 'code2image');
        break;
    }
  }

  context.subscriptions.push(convertToClipboard, convertToFile, quickSettings);
}

export function deactivate() {}