# MATCH ARCHIVE

虚拟嘉宾匹配系统。一个使用 React + Vite 构建的单页前端，通过“三观筛选 → 三维量化”的两阶段流程展示赛季嘉宾档案。

> Values First. Metrics Follow. 三观优先，指标随后。

## 安装依赖

```bash
npm install
```

## 本地运行

```bash
npm run dev
```

Vite 会在终端中显示本地访问地址。

## 构建与预览

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`。

## Mock 数据

所有嘉宾演示数据统一存放在：

```text
src/data/contestants.js
```

当前页面不连接后端，不包含登录、数据库、用户提交或在线编辑功能。

## 新增嘉宾

在 `src/data/contestants.js` 的 `contestants` 数组中添加一条对象。请提供稳定且唯一的 `id`，并按现有结构填写 `season`、`name`、`age`、`valuesStatus`、`scores`、`tags`、`summary`、`strengths`、`observations` 和 `updatedAt`。

`valuesStatus` 仅使用以下内部值：

- `match`：符合，完整解锁第二阶段；
- `partial`：基本符合，条件性解锁第二阶段；
- `mismatch`：不符合，锁定第二阶段。

综合分由 `src/utils/score.js` 动态计算，不需要写入数据对象。评分范围为 0—10。

## 新增赛季

直接为新嘉宾填写新的 `season`（例如 `S3`）。页面会根据数据自动生成赛季导航、嘉宾数量和赛季统计；无需额外维护赛季列表。

## GitHub Pages 部署

`vite.config.js` 已设置：

```js
base: '/sister-match-board/'
```

仓库包含 `.github/workflows/deploy.yml`。将代码推送到 `main` 分支后，可在 GitHub 仓库的 **Settings → Pages** 中将 Source 设置为 **GitHub Actions**，工作流会构建并发布 `dist/`。预计访问地址：

```text
https://wwhite007.github.io/sister-match-board/
```

当前本地开发过程不会自动执行远程部署。
