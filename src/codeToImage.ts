import * as child_process from 'child_process';
import * as fs from 'fs';
import hljs from 'highlight.js';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';

// 获取插件配置
function getConfig() {
  const config = vscode.workspace.getConfiguration('code2image');
  return {
    theme: config.get('theme', 'default'),
    padding: config.get('padding', 24),
    borderRadius: config.get('borderRadius', 8),
    showLineNumbers: config.get('showLineNumbers', true),
    fontSize: config.get('fontSize', 18),
    scale: config.get('scale', 2),
    fontFamily: config.get('fontFamily', 'Consolas, Courier New, monospace'),
    watermark: config.get('watermark', ''),
    backgroundColor: config.get('backgroundColor', ''),
    shadowEnabled: config.get('shadowEnabled', true)
  };
}

// 计算代码内容的实际尺寸
function calculateContentSize(code: string, config: any): { width: number, height: number } {
  const lines = code.split('\n');
  const maxLineLength = Math.max(...lines.map(line => line.length));

  // 字符宽度估算（等宽字体）
  const charWidth = config.fontSize * 0.6; // 等宽字体的字符宽度约为字体大小的0.6倍
  const lineHeight = config.fontSize * 1.5; // 行高为字体大小的1.5倍

  // 计算内容宽度
  let contentWidth = maxLineLength * charWidth;

  // 如果显示行号，需要加上行号的宽度
  if (config.showLineNumbers) {
    const lineNumberWidth = Math.max(2, lines.length.toString().length) * charWidth + 16; // 16px是右边距
    contentWidth += lineNumberWidth;
  }

  // 计算内容高度
  const contentHeight = lines.length * lineHeight;

  // 加上内边距
  const totalWidth = contentWidth + (config.padding * 2);
  const totalHeight = contentHeight + (config.padding * 2);

  return {
    width: Math.ceil(totalWidth),
    height: Math.ceil(totalHeight)
  };
}

// 生成HTML内容
function generateHtml(code: string, language: string): string {
  const config = getConfig();
  const isDark = config.theme === 'dark' || (config.theme === 'default' && vscode.window.activeColorTheme.kind === vscode.ColorThemeKind.Dark);

  // 计算内容尺寸
  const contentSize = calculateContentSize(code, config);

  // 基本样式
  const backgroundColor = config.backgroundColor || (isDark ? '#1e1e1e' : '#ffffff');
  const textColor = isDark ? '#d4d4d4' : '#000000';

  // 生成HTML
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=${contentSize.width}, height=${contentSize.height}">
      <style>
        * {
          box-sizing: border-box;
        }
        html, body {
          margin: 0;
          padding: 0;
          background: transparent;
          width: ${contentSize.width}px;
          height: ${contentSize.height}px;
          overflow: hidden;
        }
        .container {
          background-color: ${backgroundColor};
          color: ${textColor};
          font-family: ${config.fontFamily};
          font-size: ${config.fontSize}px;
          padding: ${config.padding}px;
          border-radius: ${config.borderRadius}px;
          overflow: hidden;
          ${config.shadowEnabled ? `box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);` : ''}
          width: ${contentSize.width}px;
          height: ${contentSize.height}px;
          line-height: 1.5;
          position: relative;
          box-sizing: border-box;
        }
        pre {
          margin: 0;
          padding: 0;
          overflow: hidden;
        }
        code {
          font-family: ${config.fontFamily};
          white-space: pre;
          font-size: ${config.fontSize}px;
          line-height: 1.5;
        }
        .line-numbers {
          text-align: right;
          padding-right: 16px;
          color: #858585;
          user-select: none;
          font-size: ${config.fontSize}px;
          opacity: 0.7;
          min-width: ${Math.max(2, code.split('\n').length.toString().length)}ch;
          line-height: 1.5;
        }
        .code-content {
          display: flex;
          align-items: flex-start;
        }
        .code-text {
          flex: 1;
          overflow: hidden;
        }
        .watermark {
          position: absolute;
          bottom: 8px;
          right: 12px;
          font-size: ${Math.max(10, config.fontSize * 0.6)}px;
          color: ${isDark ? '#666' : '#999'};
          opacity: 0.6;
          pointer-events: none;
        }
        
        /* Highlight.js 样式 - 暗色主题 */
        ${isDark ? `
        .hljs {
          display: block;
          overflow: hidden;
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
          overflow: hidden;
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
            ${code.split('\n').map((_, i) => (i + 1).toString().padStart(Math.max(2, code.split('\n').length.toString().length), ' ')).join('<br>')}
          </div>
          ` : ''}
          <div class="code-text">
            <pre><code class="hljs language-${language}">${highlightCode(code, language)}</code></pre>
          </div>
        </div>
        ${config.watermark ? `<div class="watermark">${escapeHtml(config.watermark)}</div>` : ''}
      </div>
    </body>
    </html>
  `;
}

// Vue文件特殊处理：检测并高亮其中的JavaScript代码
function highlightVueCode(code: string): string {
  try {
    // 检测是否包含Vue的script标签
    const scriptMatch = code.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
    const templateMatch = code.match(/<template[^>]*>([\s\S]*?)<\/template>/i);
    const styleMatch = code.match(/<style[^>]*>([\s\S]*?)<\/style>/i);

    let result = escapeHtml(code);

    // 如果包含script标签，高亮其中的JavaScript代码
    if (scriptMatch) {
      const scriptContent = scriptMatch[1].trim();
      if (scriptContent) {
        try {
          const highlightedScript = hljs.highlight(scriptContent, { language: 'javascript' }).value;
          result = result.replace(
            escapeHtml(scriptContent),
            highlightedScript
          );
        } catch (e) {
          console.log('Vue script高亮失败，使用自动检测');
          try {
            const highlightedScript = hljs.highlightAuto(scriptContent).value;
            result = result.replace(
              escapeHtml(scriptContent),
              highlightedScript
            );
          } catch (e2) {
            // 如果都失败了，保持原样
          }
        }
      }
    }

    // 如果包含template标签，高亮其中的HTML代码
    if (templateMatch) {
      const templateContent = templateMatch[1].trim();
      if (templateContent) {
        try {
          const highlightedTemplate = hljs.highlight(templateContent, { language: 'html' }).value;
          result = result.replace(
            escapeHtml(templateContent),
            highlightedTemplate
          );
        } catch (e) {
          // 模板高亮失败，保持原样
        }
      }
    }

    // 如果包含style标签，高亮其中的CSS代码
    if (styleMatch) {
      const styleContent = styleMatch[1].trim();
      if (styleContent) {
        try {
          // 检测是否是SCSS/SASS
          const styleTag = code.match(/<style[^>]*lang=['"]?(scss|sass)['"]?[^>]*>/i);
          const cssLanguage = styleTag ? styleTag[1] : 'css';
          const highlightedStyle = hljs.highlight(styleContent, { language: cssLanguage }).value;
          result = result.replace(
            escapeHtml(styleContent),
            highlightedStyle
          );
        } catch (e) {
          // 样式高亮失败，保持原样
        }
      }
    }

    // 高亮Vue标签本身
    result = result.replace(
      /&lt;(\/?)(?:template|script|style)([^&]*?)&gt;/g,
      '<span class="hljs-tag">&lt;<span class="hljs-name">$1$2</span>&gt;</span>'
    );

    return result;
  } catch (error) {
    console.error('Vue代码高亮出错:', error);
    return escapeHtml(code);
  }
}

// 使用highlight.js进行语法高亮
function highlightCode(code: string, language: string): string {
  try {
    // 特殊处理Vue文件
    if (language.toLowerCase() === 'vue') {
      console.log('检测到Vue文件，使用特殊处理');
      return highlightVueCode(code);
    }

    // 扩展语言映射
    const languageMap: { [key: string]: string } = {
      'typescript': 'typescript',
      'javascript': 'javascript',
      'js': 'javascript',
      'ts': 'typescript',
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'sass': 'scss',
      'less': 'less',
      'json': 'json',
      'jsonc': 'json',
      'python': 'python',
      'py': 'python',
      'java': 'java',
      'csharp': 'csharp',
      'cs': 'csharp',
      'go': 'go',
      'rust': 'rust',
      'rs': 'rust',
      'php': 'php',
      'ruby': 'ruby',
      'rb': 'ruby',
      'markdown': 'markdown',
      'md': 'markdown',
      'yaml': 'yaml',
      'yml': 'yaml',
      'xml': 'xml',
      'jsx': 'javascript',
      'tsx': 'typescript',
      'shell': 'bash',
      'bash': 'bash',
      'zsh': 'bash',
      'fish': 'bash',
      'powershell': 'powershell',
      'ps1': 'powershell',
      'c': 'c',
      'cpp': 'cpp',
      'c++': 'cpp',
      'cc': 'cpp',
      'cxx': 'cpp',
      'swift': 'swift',
      'kotlin': 'kotlin',
      'kt': 'kotlin',
      'dart': 'dart',
      'sql': 'sql',
      'dockerfile': 'dockerfile',
      'nginx': 'nginx',
      'apache': 'apache',
      'ini': 'ini',
      'toml': 'toml',
      'r': 'r',
      'matlab': 'matlab',
      'm': 'matlab',
      'perl': 'perl',
      'pl': 'perl',
      'lua': 'lua',
      'haskell': 'haskell',
      'hs': 'haskell',
      'scala': 'scala',
      'clojure': 'clojure',
      'clj': 'clojure',
      'elixir': 'elixir',
      'ex': 'elixir',
      'erlang': 'erlang',
      'erl': 'erlang'
    };

    const mappedLanguage = languageMap[language.toLowerCase()] || language.toLowerCase();

    console.log(`尝试高亮语言: ${language} -> ${mappedLanguage}`);

    // 首先尝试指定语言高亮
    try {
      const result = hljs.highlight(code, { language: mappedLanguage });
      console.log(`高亮成功: ${mappedLanguage}`);
      return result.value;
    } catch (e) {
      console.log(`指定语言高亮失败: ${mappedLanguage}, 尝试自动检测`);
      // 如果指定语言失败，尝试自动检测
      try {
        const result = hljs.highlightAuto(code);
        console.log(`自动检测成功: ${result.language}`);
        return result.value;
      } catch (e2) {
        console.log('自动检测也失败，返回转义后的代码');
        return escapeHtml(code);
      }
    }
  } catch (error) {
    console.error('代码高亮出错:', error);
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

// 获取Chrome可执行文件路径
function getChromeExecutablePath(): string {
  const platform = process.platform;

  if (platform === 'darwin') {
    const paths = [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium'
    ];
    for (const chromePath of paths) {
      if (fs.existsSync(chromePath)) {
        return `"${chromePath}"`;
      }
    }
  } else if (platform === 'win32') {
    const paths = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'chrome'
    ];
    for (const chromePath of paths) {
      if (chromePath === 'chrome' || fs.existsSync(chromePath)) {
        return `"${chromePath}"`;
      }
    }
  } else if (platform === 'linux') {
    const paths = ['google-chrome', 'chromium-browser', 'chromium'];
    for (const chromePath of paths) {
      try {
        child_process.execSync(`which ${chromePath}`, { stdio: 'ignore' });
        return chromePath;
      } catch (e) {
        continue;
      }
    }
  }

  throw new Error('未找到Chrome浏览器，请安装Chrome或Chromium');
}

// 将代码转换为图片并复制到剪贴板
export async function convertToImage(code: string, language: string): Promise<void> {
  return new Promise(async (resolve, reject) => {
    try {
      const tempDir = os.tmpdir();
      const tempHtmlPath = path.join(tempDir, `code-${Date.now()}.html`);
      const tempImagePath = path.join(tempDir, `code-${Date.now()}.png`);
      const html = generateHtml(code, language);

      fs.writeFileSync(tempHtmlPath, html);

      const config = getConfig();
      const contentSize = calculateContentSize(code, config);
      const scale = config.scale;
      const chromePath = getChromeExecutablePath();
      const platform = process.platform;

      // 使用精确的窗口大小，确保截图区域与内容匹配
      const windowWidth = Math.ceil(contentSize.width * scale);
      const windowHeight = Math.ceil(contentSize.height * scale);

      if (platform === 'darwin') {
        await executeCommand(`
          ${chromePath} --headless --disable-gpu --window-size=${windowWidth},${windowHeight} --hide-scrollbars --screenshot="${tempImagePath}" --default-background-color=00000000 --force-device-scale-factor=${scale} --virtual-time-budget=2000 "file://${tempHtmlPath}" && 
          osascript -e 'set the clipboard to (read (POSIX file "${tempImagePath}") as TIFF picture)'
        `);
      } else if (platform === 'win32') {
        await executeCommand(`
          ${chromePath} --headless --disable-gpu --window-size=${windowWidth},${windowHeight} --hide-scrollbars --screenshot="${tempImagePath}" --default-background-color=00000000 --force-device-scale-factor=${scale} --virtual-time-budget=2000 "file:///${tempHtmlPath.replace(/\\/g, '/')}" && 
          powershell -command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Clipboard]::SetImage([System.Drawing.Image]::FromFile('${tempImagePath}'))"
        `);
      } else if (platform === 'linux') {
        await executeCommand(`
          ${chromePath} --headless --disable-gpu --window-size=${windowWidth},${windowHeight} --hide-scrollbars --screenshot="${tempImagePath}" --default-background-color=00000000 --force-device-scale-factor=${scale} --virtual-time-budget=2000 "file://${tempHtmlPath}" && 
          xclip -selection clipboard -t image/png -i "${tempImagePath}"
        `);
      }

      // 清理临时文件
      setTimeout(() => {
        if (fs.existsSync(tempHtmlPath)) fs.unlinkSync(tempHtmlPath);
        if (fs.existsSync(tempImagePath)) fs.unlinkSync(tempImagePath);
      }, 1000);

      resolve();
    } catch (error) {
      reject(error);
    }
  });
}

// 将代码转换为图片并保存到文件
export async function saveImageToFile(code: string, language: string): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const tempDir = os.tmpdir();
      const tempHtmlPath = path.join(tempDir, `code-${Date.now()}.html`);
      const html = generateHtml(code, language);

      fs.writeFileSync(tempHtmlPath, html);

      // 让用户选择保存位置
      const saveUri = await vscode.window.showSaveDialog({
        defaultUri: vscode.Uri.file(path.join(os.homedir(), 'Desktop', `code-${Date.now()}.png`)),
        filters: {
          'PNG图片': ['png'],
          '所有文件': ['*']
        }
      });

      if (!saveUri) {
        if (fs.existsSync(tempHtmlPath)) fs.unlinkSync(tempHtmlPath);
        reject(new Error('用户取消了保存操作'));
        return;
      }

      const outputPath = saveUri.fsPath;
      const config = getConfig();
      const contentSize = calculateContentSize(code, config);
      const scale = config.scale;
      const chromePath = getChromeExecutablePath();
      const platform = process.platform;

      // 使用精确的窗口大小
      const windowWidth = Math.ceil(contentSize.width * scale);
      const windowHeight = Math.ceil(contentSize.height * scale);

      if (platform === 'darwin') {
        await executeCommand(`
          ${chromePath} --headless --disable-gpu --window-size=${windowWidth},${windowHeight} --hide-scrollbars --screenshot="${outputPath}" --default-background-color=00000000 --force-device-scale-factor=${scale} --virtual-time-budget=2000 "file://${tempHtmlPath}"
        `);
      } else if (platform === 'win32') {
        await executeCommand(`
          ${chromePath} --headless --disable-gpu --window-size=${windowWidth},${windowHeight} --hide-scrollbars --screenshot="${outputPath}" --default-background-color=00000000 --force-device-scale-factor=${scale} --virtual-time-budget=2000 "file:///${tempHtmlPath.replace(/\\/g, '/')}"
        `);
      } else if (platform === 'linux') {
        await executeCommand(`
          ${chromePath} --headless --disable-gpu --window-size=${windowWidth},${windowHeight} --hide-scrollbars --screenshot="${outputPath}" --default-background-color=00000000 --force-device-scale-factor=${scale} --virtual-time-budget=2000 "file://${tempHtmlPath}"
        `);
      }

      // 清理临时文件
      setTimeout(() => {
        if (fs.existsSync(tempHtmlPath)) fs.unlinkSync(tempHtmlPath);
      }, 1000);

      resolve(outputPath);
    } catch (error) {
      reject(error);
    }
  });
}

// 执行系统命令
async function executeCommand(command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    child_process.exec(command, { timeout: 30000 }, (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(stdout);
    });
  });
}