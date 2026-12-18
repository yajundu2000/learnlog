# learnlog

一个用来练手的静态站点。没有框架，没有构建步骤，没有依赖。

用 HTML + CSS + 原生 JavaScript 写成，通过 GitHub Pages 发布。

## 本地预览

直接双击 `index.html` 就能看。想用本地服务器：

```bash
python3 -m http.server 8000
```

然后打开 http://localhost:8000

## 目录结构

```
learnlog/
├── index.html        首页
├── notes.html        笔记列表
├── about.html        关于本页
├── css/
│   └── style.css     全部样式与主题变量
├── js/
│   └── main.js       主题切换、筛选、打卡
├── .gitignore
└── README.md
```

## 技术要点

- **主题切换**：颜色全部收在 `:root` 的 CSS 自定义属性里，切到亮色只改 `html[data-theme]`。
  用户选择存在 localStorage，下次打开直接还原。
- **笔记筛选**：按 `data-tag` 属性过滤，卡片显隐用原生 `hidden` 属性。
- **每日打卡**：往 localStorage 写一个 `YYYY-MM-DD` 字符串数组，连续天数用日期差算。
  数据只留在浏览器本地，不上传任何服务器。

## 发布到 GitHub Pages

1. 在 GitHub 新建一个仓库，比如 `learnlog`。
2. 推送代码：

   ```bash
   git remote add origin git@github.com:<用户名>/learnlog.git
   git push -u origin main
   ```

3. 仓库 **Settings → Pages**，Source 选 `Deploy from a branch`，Branch 选 `main`，
   目录选 `/ (root)`，保存。
4. 等 1–2 分钟，站点地址是 `https://<用户名>.github.io/<仓库名>/`。

之后每次 `git push`，站点会自动更新。

## 改动建议

- 换配色：改 `css/style.css` 里 `:root` 的 `--accent`。
- 换标题：改 `index.html` 的 `<h1>`。
- 加页面：复制一份 HTML，在 `<nav>` 里加链接。
