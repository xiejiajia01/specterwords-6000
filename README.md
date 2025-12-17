# Specter Words 6000 (Moyu Words) 👻

> **隐蔽、高效、极客风的单词记忆工具。在代码中寻找诗意，在摸鱼中悄悄进步。**

> **Stealthy, efficient, geek-style vocabulary tool. Find poetry in code, and improve while slacking off.**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Vercel](https://img.shields.io/badge/deploy-vercel-black)

## 📖 什么是"摸鱼"？(The "Moyu" Logic)

**"Moyu" (摸鱼)** 指在工作时间偷懒。但 Specter Words 是利用摸鱼甚至全部闲暇的工作时间背单词，毕竟背单词这种消耗体力的活动，谁也不会用下班时间去做，毕竟上班的时间是最多的，下班的时间是自己的。

我们深知在开放式办公室背单词的尴尬。打开一个花原本背单词软件？太显眼了。
Specter Words 的核心设计哲学是 **"Camouflage" (伪装)**：

1.  **Stealth Mode (伪装模式)**:
    *   界面完美复刻 **VS Code** 编辑器风格。
    *   单词伪装成 **代码变量**。
    *   释义伪装成 **字符串**。
    *   例句伪装成 **注释**。
    *   同事路过只觉得你在 Review 代码，实际上你在通过 `console.log` 记忆 GRE 词汇。
2.  **键盘流操作**: 支持方向键翻页，无需鼠标频繁点击，减少动作幅度。
3.  **零压力**: 随时 `Esc` 或点击关闭按钮退出伪装，无缝切换。

---

## ✨ Features (功能特性)

### 🕵️‍♂️ Stealth Mode (伪装模式)
*   **IDE 仿真**: 看起来就像真的在写 TypeScript React 代码。
*   **语法高亮**: 不同的单词属性（词性、释义）拥有不同的代码高亮颜色。
*   **Debug 风格**: 底部状态栏显示 "Ln X, Col 1"，毫无违和感。
*   **书签断点**: 点击行号区域（Gutter）加星标，就像打断点一样收藏单词。

### 🏠 Normal Mode (正常模式)
*   **精美卡片UI**: 适合在家或私人时间专注学习。
*   **动效交互**: 流畅的卡片展开与 hover 效果。
*   **详情展示**: 包含音标、完整例句、笔记。

### 🛠 Tools (工具)
*   **自动进度保存**: 自动记录你上次背到的页码。
*   **过滤器**: 支持搜索单词或只看收藏（Favorites）。
*   **主题切换**:由于是"IDE"，当然支持 Light/Dark 主题切换。
*   **响应式布局**: 手机上也能假装看代码。

---

## 🚀 Quick Start (快速开始)

### 一键部署 (Deploy with Vercel)

最简单的使用方式是将其部署到你自己的 Vercel 账户，获得一个永久的免费域名。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fxiejiajia01%2Fspecterwords-6000)

1.  点击上面的按钮。
2.  登录/注册 Vercel (支持 GitHub 登录)。
3.  创建一个新的 Git 仓库 (Vercel 会自动帮你 clone 这个项目)。
4.  等待 1分钟，部署完成！
5.  在手机或电脑浏览器打开你的专属链接即可开始使用。

### 本地运行 (Run Locally)

如果你想二次开发：

```bash
# Clone 仓库
git clone https://github.com/xiejiajia01/specterwords-6000.git

# 进入目录
cd specterwords-6000

# 安装依赖
npm install
# 或者
yarn install

# 启动开发服务器
npm run dev
```

打开浏览器访问 `http://localhost:3000`。

---

## 🎮 Controls (操作指南)

| 动作 | 按键/操作 | 模式 |
| :--- | :--- | :--- |
| **上一页** | `←` (左方向键) 或 点击按钮 | 通用 |
| **下一页** | `→` (右方向键) 或 点击按钮 | 通用 |
| **切换伪装模式** | 点击右下角 ⚙️ -> 🖥️ (Monitor Icon) | 正常模式 |
| **退出伪装** | 点击右上角 `X` 按钮 | 伪装模式 |
| **收藏单词** | 点击卡片星星 / 点击行号区域 | 通用 |
| **搜索** | 右上角搜索框 / 底部终端输入框 | 通用 |
| **缩放视图** | 右下角设置菜单滑块 | 正常模式 |

---

## 🤝 Contributing

欢迎提交 PR 来增加更多的"伪装皮肤" (IntelliJ, Sublime, Terminal, etc.) 或者扩充词库！

## 📄 License

MIT © [xiejiajia01](https://github.com/xiejiajia01)
