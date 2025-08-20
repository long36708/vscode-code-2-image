# Code to Image

VSCode扩展，用于将选中的代码区域转换为图片并复制到剪贴板。

## 功能

- 选中代码后，右键菜单中提供"转换为图片"选项
- 将选中代码转换为美观的图片
- 自动将生成的图片复制到剪贴板
- 支持各种编程语言的语法高亮
- 可自定义图片主题、边距和圆角

## 使用方法

1. 在编辑器中选择要转换的代码
2. 右键点击选中区域
3. 选择"Convert to Image"选项
4. 图片将自动复制到剪贴板，可直接粘贴到其他应用中

## 设置

可以通过VSCode设置自定义图片样式：

- `code2image.theme`: 图片主题 (默认、暗色、亮色)
- `code2image.padding`: 图片内边距
- `code2image.borderRadius`: 图片圆角半径
- `code2image.showLineNumbers`: 是否显示行号

## 开发

```bash
# 克隆仓库
git clone https://github.com/yourusername/vscode-code-2-image.git

# 安装依赖
npm install

# 编译
npm run compile

# 打包
vsce package
```

## 许可证

MIT