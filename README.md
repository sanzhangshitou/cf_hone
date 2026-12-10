# Hono + Vue 3 全栈管理后台

基于 **Cloudflare Workers + Hono + Vue 3 + Element Plus + Vite** 的前后端分离示例：后端提供用户、角色、日志、设置与个人资料接口，前端使用 Vue Router + Element Plus 实现登录、动态菜单、工作台、用户 CRUD、角色权限、操作日志、系统设置与个人中心。

## 快速开始

```bash
npm install
npm run dev
```

浏览器打开终端输出的地址（默认 `http://127.0.0.1:5173`）。

演示账号：`admin` / `admin123`。登录状态、系统设置与业务数据均保存在 Worker 内存中，实例重启后重置。

```bash
npm run deploy
```

## 开发脚本

| 命令                   | 说明                                       |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | 启动 Vite + Workers 本地开发服务器         |
| `npm run build`        | 类型检查并构建前端与 Worker                |
| `npm run preview`      | 构建后用 Wrangler 本地预览生产产物         |
| `npm run deploy`       | 构建并部署到 Cloudflare Workers            |
| `npm run type-check`   | Vue / Worker TypeScript 类型检查           |
| `npm run cf-typegen`   | 生成 Cloudflare 绑定类型                   |
| `npm run lint`         | ESLint 检查（Vue + TS）                    |
| `npm run lint:fix`     | ESLint 自动修复                            |
| `npm run format`       | Prettier 格式化                            |
| `npm run format:check` | Prettier 格式校验                          |
| `npm run check`        | 类型检查 + ESLint + 格式校验（提交前执行） |

Node 版本见 `.nvmrc`；VS Code 会提示安装 `.vscode/extensions.json` 中的 Vue / ESLint / Prettier 插件。

## 项目结构

```txt
src/                     # Vue 3 前端
  api/                   # 统一请求封装与接口定义
  assets/                # 全局样式
  layouts/               # 管理后台布局（动态菜单、头部、页脚）
  router/                # 路由与登录守卫
  stores/                # 登录态、用户信息、站点配置
  types/                 # 前端 API 类型
  views/                 # 登录 / 工作台 / 用户 / 角色 / 日志 / 设置 / 个人中心
  App.vue
  main.ts
server/                  # Hono 后端（Cloudflare Worker）
  index.ts               # Worker 入口、CORS、接口索引
  store.ts               # 内存数据仓库（用户 / 角色 / 日志 / 设置 / 资料）
  routes/
    users.ts             # 用户 CRUD / 统计 / 选项
    dashboard.ts         # 工作台聚合数据
    menus.ts             # 动态菜单
    roles.ts             # 角色与权限
    logs.ts              # 操作日志
    settings.ts          # 系统设置
    profile.ts           # 个人资料 / 密码
    auth.ts              # 登录 / 退出 / 会话
    helpers.ts           # 路由公共响应与参数解析
public/                  # Vite 静态资源（favicon）
vite.config.ts           # Vite + @cloudflare/vite-plugin
wrangler.jsonc           # Worker 名称、入口与 SPA 资源回退
```

## 构建与分包

- 所有页面路由均使用动态 `import()` 懒加载
- Element Plus 通过 `unplugin-vue-components` 按需引入组件与样式，不再全量注册
- 构建时统一拆分 `vue-vendor`、`element-plus-vendor`、`vendor` 与各业务页面 chunk
- `ElMessage` / `ElMessageBox` / `v-loading` 所需样式已按需显式引入

## 功能

- 登录 / 退出：独立登录页、路由守卫、退出确认
- 动态菜单：菜单由 `/api/menus` 返回，顶部导航与侧边栏联动，支持折叠
- 工作台：统计卡片、近 7 天新增趋势、部门分布、最近动态与快捷操作
- 用户管理：服务端分页、关键词搜索、部门 / 状态筛选、新增 / 编辑、启用 / 禁用、单条 / 批量删除
- 角色权限：角色用户数统计、权限分组勾选与保存，操作写入日志
- 操作日志：按关键词 / 类型筛选、分页与清空
- 系统设置：站点名称、默认分页、通知邮箱、页脚文案与功能开关，保存后即时生效
- 个人中心：查看与修改资料、修改密码，顶部用户信息同步更新
- 数据由 `@faker-js/faker` 在服务端动态生成，保存在 Worker 内存中；实例重启后重置

> 角色权限用于演示配置流程，当前未接入真实鉴权；生产环境可结合 Cloudflare Access / D1 等方案实现。

## 接口

统一返回结构：`{ code: 200, msg: 'success', data: ... }`。

| 方法   | 路径                         | 说明                                                                                |
| ------ | ---------------------------- | ----------------------------------------------------------------------------------- |
| GET    | `/api`                       | 接口索引                                                                            |
| GET    | `/api/health`                | 健康检查                                                                            |
| GET    | `/api/faker`                 | 随机生成一条用户数据                                                                |
| GET    | `/api/users`                 | 用户列表，支持 `page`、`limit`、`keyword`、`department`、`status`、`field`、`order` |
| GET    | `/api/users/stats`           | 统计数据与部门分布                                                                  |
| GET    | `/api/users/options`         | 部门 / 角色 / 状态选项                                                              |
| GET    | `/api/users/:id`             | 用户详情                                                                            |
| POST   | `/api/users`                 | 新增用户                                                                            |
| PUT    | `/api/users/:id`             | 更新用户                                                                            |
| PATCH  | `/api/users/:id/status`      | 启用 / 禁用，body：`{ "status": 0 \| 1 }`                                           |
| DELETE | `/api/users/:id`             | 删除用户                                                                            |
| POST   | `/api/users/batch-delete`    | 批量删除，body：`{ "ids": [1, 2] }`                                                 |
| GET    | `/api/menus`                 | 动态菜单（顶部 + 侧边）                                                             |
| GET    | `/api/dashboard`             | 工作台统计、趋势与最近动态                                                          |
| GET    | `/api/roles`                 | 角色列表、用户数与权限分组                                                          |
| PUT    | `/api/roles/:id/permissions` | 保存角色权限，body：`{ "permissions": ["user:view"] }`                              |
| GET    | `/api/logs`                  | 操作日志，支持 `page`、`limit`、`keyword`、`action`                                 |
| GET    | `/api/logs/actions`          | 日志类型选项                                                                        |
| DELETE | `/api/logs`                  | 清空操作日志                                                                        |
| GET    | `/api/profile`               | 当前用户资料                                                                        |
| PUT    | `/api/profile`               | 更新资料，body：`{ "name", "email", "phone", "bio" }`                               |
| PUT    | `/api/profile/password`      | 修改密码，body：`{ "oldPassword", "newPassword" }`                                  |
| GET    | `/api/settings`              | 系统设置与默认值                                                                    |
| PUT    | `/api/settings`              | 保存系统设置                                                                        |
| GET    | `/api/auth/session`          | 登录状态                                                                            |
| POST   | `/api/auth/login`            | 登录，body：`{ "username": "admin", "password": "admin123" }`                       |
| POST   | `/api/auth/logout`           | 退出登录                                                                            |

示例：

```bash
curl "http://127.0.0.1:5173/api/users?page=1&limit=10&keyword=技术部&status=1"

curl -X POST http://127.0.0.1:5173/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"张三","email":"zhangsan@example.com","phone":"13800138000","department":"技术部","role":"编辑","status":1,"score":90}'
```

> 说明：示例使用 Worker 内存存储，仅用于演示；生产环境可替换为 D1 / KV / R2 等持久化方案。
