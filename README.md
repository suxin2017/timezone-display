# Timezone Display

一个基于 React + TypeScript + Vite 的时区显示项目。

## 本地开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## 部署到 GitHub Pages

项目已经包含 GitHub Pages 自动发布工作流：

1. 把代码推送到 GitHub 仓库的 `main` 分支。
2. 在 GitHub 仓库设置中打开 `Pages`。
3. 将 `Build and deployment` 的 `Source` 设为 `GitHub Actions`。
4. 后续每次推送到 `main`，都会自动构建并发布。

工作流文件位于 `.github/workflows/deploy.yml`。
