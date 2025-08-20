import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as child_process from 'child_process';
// 导入highlight.js
import hljs from 'highlight.js';

// 获取插件配置
function getConfig() {
  const config = vscode.workspace.getConfiguration('code2image');
  return {
    theme: config.get('theme', 'default'),
    padding: config.get('padding', 24),
    borderRadius: config.get('borderRadius', 8),
    showLineNumbers: config.get('showLineNumbers', true),
    fontSize: config.get('fontSize', 18),
    scale: config.get('scale', 2)
  };
}

// 生成HTML内容
function generateHtml(code: string, language: string): string {
  const config = getConfig();
  const isDark = config.theme === 'dark' || (config.theme === 'default' && vscode.window.activeColorTheme.kind === vscode.ColorThemeKind.Dark);
  
  // 基本样式
  const backgroundColor = isDark ? '#1e1e1e' : '#ffffff';
  const textColor = isDark ? '#d4d4d4' : '#000000';
  
  // 生成HTML
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        html, body {
          margin: 0;
          padding: 0;
          background: transparent;
          width: fit-content;
          height: fit-content;
          overflow: hidden;
        }
        .container {
          background-color: ${backgroundColor};
          color: ${textColor};
          font-family: 'Consolas', 'Courier New', monospace;
          font-size: ${config.fontSize}px;
          padding: ${config.padding}px;
          border-radius: ${config.borderRadius}px;
          overflow: hidden;
          display: inline-block;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          width: fit-content;
          height: fit-content;
          line-height: 1.5;
        }
        pre {
          margin: 0;
        }
        code {
          font-family: 'Consolas', 'Courier New', monospace;
          white-space: pre;
        }
        .line-numbers {
          text-align: right;
          padding-right: 16px;
          color: #858585;
          user-select: none;
          font-size: ${config.fontSize}px;
          opacity: 0.7;
        }
        .code-content {
          display: flex;
        }
        
        /* Highlight.js 样式 - 暗色主题 */
        ${isDark ? `
        .hljs {
          display: block;
          overflow-x: auto;
          padding: 0;
          color: #abb2bf;
          background: transparent;
        }
        .hljs-comment,
        .hljs-quote {
          color: #5c6370;
          font-style: italic;
        }
        .hljs-doctag,
        .hljs-keyword,
        .hljs-formula {
          color: #c678dd;
        }
        .hljs-section,
        .hljs-name,
        .hljs-selector-tag,
        .hljs-deletion,
        .hljs-subst {
          color: #e06c75;
        }
        .hljs-literal {
          color: #56b6c2;
        }
        .hljs-string,
        .hljs-regexp,
        .hljs-addition,
        .hljs-attribute,
        .hljs-meta-string {
          color: #98c379;
        }
        .hljs-built_in,
        .hljs-class .hljs-title {
          color: #e6c07b;
        }
        .hljs-attr,
        .hljs-variable,
        .hljs-template-variable,
        .hljs-type,
        .hljs-selector-class,
        .hljs-selector-attr,
        .hljs-selector-pseudo,
        .hljs-number {
          color: #d19a66;
        }
        .hljs-symbol,
        .hljs-bullet,
        .hljs-link,
        .hljs-meta,
        .hljs-selector-id,
        .hljs-title {
          color: #61aeee;
        }
        .hljs-emphasis {
          font-style: italic;
        }
        .hljs-strong {
          font-weight: bold;
        }
        .hljs-link {
          text-decoration: underline;
        }
        ` : `
        /* Highlight.js 样式 - 亮色主题 */
        .hljs {
          display: block;
          overflow-x: auto;
          padding: 0;
          color: #383a42;
          background: transparent;
        }
        .hljs-comment,
        .hljs-quote {
          color: #a0a1a7;
          font-style: italic;
        }
        .hljs-doctag,
        .hljs-keyword,
        .hljs-formula {
          color: #a626a4;
        }
        .hljs-section,
        .hljs-name,
        .hljs-selector-tag,
        .hljs-deletion,
        .hljs-subst {
          color: #e45649;
        }
        .hljs-literal {
          color: #0184bb;
        }
        .hljs-string,
        .hljs-regexp,
        .hljs-addition,
        .hljs-attribute,
        .hljs-meta-string {
          color: #50a14f;
        }
        .hljs-built_in,
        .hljs-class .hljs-title {
          color: #c18401;
        }
        .hljs-attr,
        .hljs-variable,
        .hljs-template-variable,
        .hljs-type,
        .hljs-selector-class,
        .hljs-selector-attr,
        .hljs-selector-pseudo,
        .hljs-number {
          color: #986801;
        }
        .hljs-symbol,
        .hljs-bullet,
        .hljs-link,
        .hljs-meta,
        .hljs-selector-id,
        .hljs-title {
          color: #4078f2;
        }
        .hljs-emphasis {
          font-style: italic;
        }
        .hljs-strong {
          font-weight: bold;
        }
        .hljs-link {
          text-decoration: underline;
        }
        `}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="code-content">
          ${config.showLineNumbers ? `
          <div class="line-numbers">
            ${code.split('\n').map((_, i) => i + 1).join('<br>')}
          </div>
          ` : ''}
          <pre><code class="hljs language-${language}">${highlightCode(code, language)}</code></pre>
        </div>
      </div>
    </body>
    </html>
  `;
}

// 使用highlight.js进行语法高亮
function highlightCode(code: string, language: string): string {
  try {
    // 将VSCode语言ID映射到highlight.js支持的语言
    const languageMap: { [key: string]: string } = {
      'typescript': 'typescript',
      'javascript': 'javascript',
      'vue': 'xml', // highlight.js 通过 xml 处理 vue 文件
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'less': 'less',
      'json': 'json',
      'python': 'python',
      'java': 'java',
      'csharp': 'csharp',
      'go': 'go',
      'rust': 'rust',
      'php': 'php',
      'ruby': 'ruby',
      'markdown': 'markdown',
      'yaml': 'yaml',
      'xml': 'xml',
      'jsx': 'javascript',
      'tsx': 'typescript',
      'shell': 'bash',
      'bash': 'bash',
      'powershell': 'powershell',
      'c': 'c',
      'cpp': 'cpp',
      'swift': 'swift',
      'kotlin': 'kotlin',
      'dart': 'dart',
      'sql': 'sql'
    };

    // 获取映射后的语言
    const mappedLanguage = languageMap[language] || language;
    
    // 使用highlight.js进行高亮
    try {
      // 尝试使用指定语言进行高亮
      return hljs.highlight(code, { language: mappedLanguage }).value;
    } catch (e) {
      // 如果指定语言失败，尝试自动检测
      return hljs.highlightAuto(code).value;
    }
  } catch (error) {
    console.error('代码高亮出错:', error);
    // 如果高亮失败，返回转义后的代码
    return escapeHtml(code);
  }
}

// HTML转义
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 将代码转换为图片并复制到剪贴板
export async function convertToImage(code: string, language: string): Promise<void> {
  return new Promise(async (resolve, reject) => {
    try {
      // 创建临时HTML文件
      const tempDir = os.tmpdir();
      const tempHtmlPath = path.join(tempDir, `code-${Date.now()}.html`);
      const tempImagePath = path.join(tempDir, `code-${Date.now()}.png`);
      const html = generateHtml(code, language);
      
      fs.writeFileSync(tempHtmlPath, html);
      
      // 获取配置的缩放比例
      const config = getConfig();
      const scale = config.scale;
      
      // 使用系统命令将HTML转换为图片
      // 这里我们使用不同平台的方法来实现
      const platform = process.platform;
      
      if (platform === 'darwin') {
        // macOS - 使用Chrome无头模式
        await executeCommand(`
          /Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --headless --disable-gpu --window-size=3000,3000 --hide-scrollbars --screenshot=${tempImagePath} --default-background-color=00000000 --force-device-scale-factor=${scale} file://${tempHtmlPath} && 
          osascript -e 'set the clipboard to (read (POSIX file "${tempImagePath}") as TIFF picture)'
        `);
      } else if (platform === 'win32') {
        // Windows - 使用Chrome和PowerShell
        await executeCommand(`
          start /b chrome --headless --disable-gpu --window-size=3000,3000 --hide-scrollbars --screenshot=${tempImagePath} --default-background-color=00000000 --force-device-scale-factor=${scale} file://${tempHtmlPath} && 
          powershell -command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Clipboard]::SetImage([System.Drawing.Image]::FromFile('${tempImagePath}'))"
        `);
      } else if (platform === 'linux') {
        // Linux - 使用Chrome和xclip
        await executeCommand(`
          google-chrome --headless --disable-gpu --window-size=3000,3000 --hide-scrollbars --screenshot=${tempImagePath} --default-background-color=00000000 --force-device-scale-factor=${scale} file://${tempHtmlPath} && 
          xclip -selection clipboard -t image/png -i ${tempImagePath}
        `);
      } else {
        throw new Error(`不支持的平台: ${platform}`);
      }
      
      // 清理临时文件
      fs.unlinkSync(tempHtmlPath);
      fs.unlinkSync(tempImagePath);
      
      resolve();
    } catch (error) {
      reject(error);
    }
  });
}

// 执行系统命令
async function executeCommand(command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    child_process.exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(stdout);
    });
  });
}