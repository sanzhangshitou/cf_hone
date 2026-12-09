# Hono + Layui 用户管理示例

基于 **Cloudflare Workers + Hono + Layui** 的前后端联动示例：后端提供完整的用户 CRUD 接口，前端使用 Layui 表格 / 表单 / 弹窗实现增删改查、搜索、分页、排序与统计。

## 快速开始

```bash
npm install
npm run dev
```

浏览器打开终端输出的地址（默认 `http://127.0.0.1:8787`）。

```bash
npm run deploy
```

## 开发脚本

| 命令                   | 说明                                       |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | 启动本地开发服务器（Wrangler）             |
| `npm run deploy`       | 构建并部署到 Cloudflare Workers            |
| `npm run typecheck`    | TypeScript 类型检查                        |
| `npm run lint`         | ESLint 检查                                |
| `npm run lint:fix`     | ESLint 自动修复                            |
| `npm run format`       | Prettier 格式化                            |
| `npm run format:check` | Prettier 格式校验                          |
| `npm run check`        | 类型检查 + ESLint + 格式校验（提交前执行） |
| `npm run cf-typegen`   | 生成 Cloudflare 绑定类型                   |

代码规范由 ESLint（flat config）与 Prettier 统一，Node 版本见 `.nvmrc`；VS Code 会提示安装 `.vscode/extensions.json` 中的推荐插件。

## 功能

- 统计卡片：用户总数、启用 / 禁用数、平均评分（实时读取接口）
- 用户表格：服务端分页、关键词搜索、部门 / 状态筛选、按 ID / 评分 / 创建时间排序
- 新增 / 编辑：Layui 弹窗表单，前后端双重校验，部门 / 角色选项来自接口
- 启用 / 禁用、单条删除、批量删除
- 部门人数分布，随数据变化自动刷新
- 数据由 `@faker-js/faker` 在服务端动态生成，保存在 Worker 内存中；实例重启后重置

## 接口

统一返回结构：`{ code: 200, msg: 'success', data: ... }`。

| 方法   | 路径                      | 说明                                                                                |
| ------ | ------------------------- | ----------------------------------------------------------------------------------- |
| GET    | `/api`                    | 接口索引                                                                            |
| GET    | `/api/health`             | 健康检查                                                                            |
| GET    | `/api/faker`              | 随机生成一条用户数据                                                                |
| GET    | `/api/users`              | 用户列表，支持 `page`、`limit`、`keyword`、`department`、`status`、`field`、`order` |
| GET    | `/api/users/stats`        | 统计数据与部门分布                                                                  |
| GET    | `/api/users/options`      | 部门 / 角色 / 状态选项                                                              |
| GET    | `/api/users/:id`          | 用户详情                                                                            |
| POST   | `/api/users`              | 新增用户                                                                            |
| PUT    | `/api/users/:id`          | 更新用户                                                                            |
| PATCH  | `/api/users/:id/status`   | 启用 / 禁用，body：`{ "status": 0 \| 1 }`                                           |
| DELETE | `/api/users/:id`          | 删除用户                                                                            |
| POST   | `/api/users/batch-delete` | 批量删除，body：`{ "ids": [1, 2] }`                                                 |

用户字段：`name`、`email`、`phone`、`department`、`role`、`status`、`score`。

示例：

```bash
curl "http://127.0.0.1:8787/api/users?page=1&limit=10&keyword=技术部&status=1"

curl -X POST http://127.0.0.1:8787/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"张三","email":"zhangsan@example.com","phone":"13800138000","department":"技术部","role":"编辑","status":1,"score":90}'
```

## 目录结构

```txt
src/
  index.ts        # Hono 应用入口、接口索引、健康检查、随机数据
  routes/users.ts # 用户 CRUD / 统计 / 选项接口
  store.ts        # 内存数据仓库（faker 初始化 + 增删改查）
public/
  index.html      # Layui 管理页面
  assets/app.js   # 表格、表单、弹窗与接口联动
  assets/app.css  # 页面样式
```

> 说明：示例使用 Worker 内存存储，仅用于演示；生产环境可替换为 D1 / KV / R2 等持久化方案。
