# 项目url:
https://match-archive-production.up.railway.app/sister-match-board/
# MATCH ARCHIVE

虚拟嘉宾匹配系统现已升级为完整的 React + Vite、Node.js + Express、SQLite 应用。所有嘉宾数据和管理功能均需要管理员登录，浏览器只保留主题偏好，不保存密码、登录令牌或嘉宾数据。

> Values First. Metrics Follow. 三观优先，指标随后。

## 技术结构

- 前端：React + Vite
- 后端：Node.js + Express
- 数据库：SQLite（`better-sqlite3`）
- 登录认证：`express-session` + HttpOnly Cookie
- 密码校验：bcrypt

## 安装依赖

```bash
npm install
```

## 环境配置

后端配置位于 `server/.env`。该文件已被 `.gitignore` 排除，不会提交到 Git。

可复制 `server/.env.example`，并设置：

```env
PORT=3001
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=替换为 bcrypt 哈希
SESSION_SECRET=替换为长随机字符串
```

可以使用下面的命令生成新的密码哈希：

```bash
node --input-type=module -e "import bcrypt from 'bcrypt'; console.log(await bcrypt.hash('你的新密码', 12))"
```

## 本地开发

```bash
npm run dev
```

该命令会同时启动：

- Vite 前端：`http://localhost:5173/sister-match-board/`
- Express 后端：`http://127.0.0.1:3001`

Vite 会将 `/api` 请求代理到端口 3001。

## 生产构建与启动

```bash
npm run build
npm start
```

然后访问：

```text
http://127.0.0.1:3001/sister-match-board/
```

Express 会托管 `dist/` 中的前端文件并提供 `/api` 接口。

## 测试

```bash
npm test
```

集成测试覆盖：

- 未登录访问受保护 API 返回 401；
- 正确和错误密码登录；
- `/api/auth/me` 刷新登录状态；
- 新增、编辑和删除嘉宾；
- 空字段保持为 `null`；
- 退出登录后 Session 失效。

## 数据库

数据库默认创建在：

```text
server/data/match-archive.db
```

仅当 `contestants` 表为空时，后端才会写入四位初始嘉宾。数据库文件、WAL 文件和 `server/.env` 均不会进入 Git。

## API

```text
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/contestants
POST   /api/contestants
PUT    /api/contestants/:id
DELETE /api/contestants/:id
```

除登录接口外，所有嘉宾接口都需要有效 Session。

## 部署说明

GitHub Pages 只能托管静态文件，无法运行 Express、SQLite 或服务端 Session，因此不再作为完整应用的部署目标。本仓库采用以下发布方式：

- GitHub 保存完整源码并通过 `.github/workflows/ci.yml` 自动测试、构建；
- Render 从 GitHub 仓库构建并运行 Node.js 服务；
- Render 持久化磁盘保存 SQLite 数据库与服务端 Session；
- `render.yaml` 描述构建命令、启动命令、健康检查和磁盘挂载。

### 从 GitHub 部署到 Render

1. 将当前分支合并到 GitHub 的 `main` 分支。
2. 登录 Render，选择 **New → Blueprint**，连接本 GitHub 仓库。
3. Render 读取根目录的 `render.yaml` 后，为以下变量填写值：
   - `ADMIN_USERNAME`：管理员用户名；
   - `ADMIN_PASSWORD_HASH`：管理员密码的 bcrypt 哈希。
4. `SESSION_SECRET` 由 Render 自动生成，不要将真实值提交到 Git。
5. 应用部署成功后访问：

```text
https://<Render 分配的域名>/sister-match-board/
```

`render.yaml` 使用带持久化磁盘的实例，因为免费临时文件系统会在重启或重新部署后丢失 SQLite 数据。若改成无磁盘实例，登录与 CRUD 仍能运行，但数据库内容不能保证长期保留。
