# Code to Image - VSCode扩展

🎨 将您的代码转换为美观的图片，支持语法高亮和自定义样式！

## ✨ 功能特性

- 🖼️ **代码转图片**：将选中的代码或整个文件转换为高质量图片
- 📋 **一键复制**：自动复制到剪贴板，方便粘贴到其他应用
- 💾 **保存文件**：直接保存为PNG图片文件
- 🎨 **语法高亮**：支持100+种编程语言的语法高亮
- ⚙️ **高度自定义**：支持主题、字体、大小、水印等多种自定义选项
- ⌨️ **快捷键支持**：快速访问常用功能
- 🔧 **智能检测**：自动检测Chrome浏览器路径

## 🚀 使用方法

### 基本使用

1. **选中代码**：在编辑器中选择要转换的代码片段
2. **右键菜单**：右键点击选中区域，选择相应选项：
   - `转换为图片` - 复制到剪贴板
   - `保存为图片文件` - 保存到本地文件
   - `快速设置` - 快速调整设置

### 快捷键

- `Ctrl+Shift+C` (Mac: `Cmd+Shift+C`) - 转换为图片并复制到剪贴板
- `Ctrl+Shift+S` (Mac: `Cmd+Shift+S`) - 保存为图片文件

### 命令面板

按 `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`) 打开命令面板，搜索：
- `Code2Image: 转换为图片`
- `Code2Image: 保存为图片文件`
- `Code2Image: 快速设置`

## ⚙️ 配置选项

在VSCode设置中搜索 `code2image` 可以找到以下配置选项：

### 基本设置
- **主题** (`code2image.theme`): 选择图片主题
  - `default` - 跟随VSCode主题
  - `dark` - 暗色主题
  - `light` - 亮色主题

- **字体大小** (`code2image.fontSize`): 代码字体大小 (默认: 18px)
- **字体族** (`code2image.fontFamily`): 字体族 (默认: Consolas, Courier New, monospace)
- **缩放比例** (`code2image.scale`): 图片缩放比例 (默认: 2x)

### 样式设置
- **内边距** (`code2image.padding`): 代码周围的内边距 (默认: 24px)
- **圆角** (`code2image.borderRadius`): 图片圆角半径 (默认: 8px)
- **显示行号** (`code2image.showLineNumbers`): 是否显示行号 (默认: true)
- **阴影效果** (`code2image.shadowEnabled`): 是否启用阴影效果 (默认: true)

### 高级设置
- **背景颜色** (`code2image.backgroundColor`): 自定义背景颜色 (十六进制颜色码，如 #1e1e1e)
- **水印** (`code2image.watermark`): 在图片右下角添加水印文字

## 🎯 支持的语言

支持所有主流编程语言的语法高亮，包括但不限于：

- **Web开发**: HTML, CSS, JavaScript, TypeScript, Vue, React (JSX/TSX)
- **后端语言**: Python, Java, C#, Go, Rust, PHP, Ruby
- **系统语言**: C, C++, Swift, Kotlin
- **脚本语言**: Shell, Bash, PowerShell, Perl, Lua
- **数据格式**: JSON, YAML, XML, SQL
- **其他**: Markdown, Dockerfile, Nginx配置等

## 🔧 系统要求

- VSCode 1.60.0 或更高版本
- Chrome 或 Chromium 浏览器 (用于生成图片)

### Chrome安装路径检测

插件会自动检测以下路径的Chrome浏览器：

**macOS:**
- `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
- `/Applications/Chromium.app/Contents/MacOS/Chromium`

**Windows:**
- `C:\Program Files\Google\Chrome\Application\chrome.exe`
- `C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`

**Linux:**
- `google-chrome`
- `chromium-browser`
- `chromium`

## 🎨 使用场景

- 📝 **技术文档**: 在文档中插入美观的代码示例
- 🎤 **技术演讲**: 制作PPT时需要展示代码
- 📱 **社交分享**: 在微信、微博等平台分享代码片段
- 📚 **教学材料**: 制作编程教程和课件
- 💼 **工作汇报**: 在报告中展示代码实现

## 🐛 故障排除

### 常见问题

1. **找不到Chrome浏览器**
   - 确保已安装Chrome或Chromium浏览器
   - 检查浏览器是否安装在标准路径

2. **图片生成失败**
   - 检查是否有足够的磁盘空间
   - 确保Chrome浏览器可以正常运行

3. **复制到剪贴板失败**
   - 在Linux系统上需要安装xclip: `sudo apt-get install xclip`
   - 确保系统剪贴板功能正常

## 📝 更新日志

### v0.0.1
- ✨ 基本的代码转图片功能
- 🎨 语法高亮支持
- ⚙️ 丰富的自定义选项
- 💾 保存到文件功能
- ⌨️ 快捷键支持
- 🔧 快速设置面板

## 🤝 贡献

欢迎提交Issue和Pull Request来帮助改进这个扩展！

## 📄 许可证

MIT License

---

**享受编码，分享美丽的代码！** ✨