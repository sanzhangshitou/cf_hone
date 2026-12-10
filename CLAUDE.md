# CLAUDE.md

## 项目概览

Cloudflare Workers 全栈管理后台示例：

- 后端：Hono（`server/`），运行在 Cloudflare Worker
- 前端：Vue 3 + Vue Router + Element Plus（`src/`）
- 构建：Vite 8 + `@cloudflare/vite-plugin`，前后端统一由 `npm run dev` 启动
- 部署：Cloudflare Workers + Static Assets，SPA 路由回退
- 演示账号：`admin` / `admin123`

## 常用命令

```bash
npm install          # 安装依赖
npm run dev          # Vite + Workers 开发服务器，默认 http://127.0.0.1:5173
npm run build        # 类型检查 + 构建前端与 Worker
npm run preview      # 构建后用 Wrangler 预览生产产物
npm run deploy       # 构建并部署到 Cloudflare Workers
npm run check        # 类型检查 + ESLint + Prettier 校验（提交前必须执行）
npm run type-check   # Vue / Worker 类型检查
npm run lint         # ESLint
npm run format       # Prettier 格式化
npm run cf-typegen   # 生成 Cloudflare 绑定类型
```

UI 改动验收：`npm run dev` 后用 `admin / admin123` 登录，检查工作台、用户、角色、日志、设置、个人中心。

## 架构说明

### 后端 `server/`

- `server/index.ts`：Worker 入口，Hono 应用，CORS、接口索引、健康检查
- `server/routes/*.ts`：按领域拆分的 API，全部挂载在 `/api` 下
- `server/routes/helpers.ts`：统一响应 `{ code, msg, data }`、JSON 解析、分页、ID 解析
- `server/store.ts`：内存数据仓库（用户 / 角色 / 权限 / 日志 / 设置 / 个人资料 / 登录态）
- 数据由 `@faker-js/faker` 初始化，Worker 实例重启后重置

新增接口时：

1. 在 `server/store.ts` 定义数据和操作
2. 在 `server/routes/` 新增或扩展路由
3. 在 `server/index.ts` 注册路由并更新 `/api` 接口索引
4. 同步更新前端类型、API 层和 README 接口表

### 前端 `src/`

- `src/main.ts`：应用入口，注册路由；Element Plus 组件由 Vite 插件按需引入
- `src/App.vue`：`el-config-provider` 中文 locale + `router-view`
- `src/router/index.ts`：路由、登录守卫、页面懒加载
- `src/layouts/AdminLayout.vue`：动态菜单、头部用户信息、退出登录、站点配置
- `src/views/`：登录、工作台、用户、角色、日志、设置、个人中心
- `src/api/index.ts`：统一 `fetch` 封装，自动解包 `{ code, msg, data }` 并抛错
- `src/types/index.ts`：前端 API 类型，需与后端保持一致
- `src/stores/app.ts`：登录态、当前用户、站点名称、页脚文案（模块级 `ref`）
- `src/assets/main.css`：全局布局与页面样式

约定：

- 菜单由 `GET /api/menus` 返回；`icon` 字段是 Element Plus 图标组件名
- 登录守卫使用 localStorage 键 `hono-vue-admin-auth`；后端登录态仅用于演示
- Axios 未使用，统一走 `src/api/index.ts` 的 `api` 对象
- Vue 模板自动转义，禁止使用 `v-html` 渲染用户数据

### 构建与分包

- 路由页面全部使用动态 `import()` 懒加载
- Element Plus 通过 `unplugin-vue-components` + `ElementPlusResolver` 按需加载
- `src/main.ts` 仅显式引入 `ElMessage` / `ElMessageBox` / `v-loading` 样式
- 不要重新引入 `app.use(ElementPlus)` 或 `element-plus/dist/index.css`
- `vite.config.ts` 统一拆分 `vue-vendor`、`element-plus-vendor`、`vendor`
- `wrangler.jsonc` 使用 `assets.run_worker_first: ["/api", "/api/*"]` 保证 API 优先，其他路径走 SPA 回退

## 代码规范

- TypeScript strict，Vue SFC 使用 `<script setup lang="ts">`
- Prettier：4 空格、单引号、无分号、行宽 100、无尾逗号
- ESLint flat config，包含 Vue 与 TypeScript 规则
- 新增依赖后必须运行 `npm run check` 和 `npm run build`
- 修改 API 时同步更新 `server/`、`src/types/index.ts`、`src/api/index.ts`、相关视图和 README

## 注意事项

- `@cloudflare/vite-plugin` 固定在 1.x：2.x 不再读取 `wrangler.jsonc`，需要迁移到 `cloudflare.config.ts`
- 当前为内存存储与演示鉴权，未接入 D1 / KV / R2 / 真实权限校验
- `dist/`、`.wrangler/`、`worker-configuration.d.ts` 已被忽略，不要提交
- `package-lock.json` 在 `.gitattributes` 中标记为生成文件（`-diff`）
- 提交信息使用 `feat:` / `fix:` / `chore:` 前缀
