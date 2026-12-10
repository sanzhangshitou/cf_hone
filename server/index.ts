import { Hono, type Context } from 'hono'
import { cors } from 'hono/cors'
import { fakerZH_CN as faker } from '@faker-js/faker'
import auth from './routes/auth'
import dashboard from './routes/dashboard'
import logs from './routes/logs'
import menus from './routes/menus'
import profile from './routes/profile'
import roles from './routes/roles'
import settings from './routes/settings'
import users from './routes/users'

const app = new Hono()

// 允许跨域访问接口，方便其它客户端联调
app.use('/api/*', cors())

// 接口索引
app.get('/api', (c) =>
    c.json({
        code: 200,
        msg: 'success',
        data: {
            name: 'Hono + Layui 前后端联动示例',
            version: '1.1.0',
            endpoints: [
                { method: 'GET', path: '/api/health', desc: '健康检查' },
                { method: 'GET', path: '/api/faker', desc: '随机生成一条用户数据' },
                { method: 'GET', path: '/api/menus', desc: '动态菜单配置' },
                { method: 'GET', path: '/api/dashboard', desc: '工作台聚合数据' },
                {
                    method: 'GET',
                    path: '/api/users',
                    desc: '用户列表（分页 / 搜索 / 筛选 / 排序）'
                },
                { method: 'GET', path: '/api/users/stats', desc: '用户统计数据' },
                { method: 'GET', path: '/api/users/options', desc: '部门 / 角色 / 状态选项' },
                { method: 'GET', path: '/api/users/:id', desc: '用户详情' },
                { method: 'POST', path: '/api/users', desc: '新增用户' },
                { method: 'PUT', path: '/api/users/:id', desc: '更新用户' },
                { method: 'PATCH', path: '/api/users/:id/status', desc: '启用 / 禁用用户' },
                { method: 'DELETE', path: '/api/users/:id', desc: '删除用户' },
                { method: 'POST', path: '/api/users/batch-delete', desc: '批量删除用户' },
                { method: 'GET', path: '/api/roles', desc: '角色与权限定义' },
                { method: 'PUT', path: '/api/roles/:id/permissions', desc: '保存角色权限' },
                { method: 'GET', path: '/api/logs', desc: '操作日志（分页 / 筛选）' },
                { method: 'GET', path: '/api/logs/actions', desc: '日志类型选项' },
                { method: 'DELETE', path: '/api/logs', desc: '清空操作日志' },
                { method: 'GET', path: '/api/profile', desc: '个人资料' },
                { method: 'PUT', path: '/api/profile', desc: '更新个人资料' },
                { method: 'PUT', path: '/api/profile/password', desc: '修改密码' },
                { method: 'GET', path: '/api/settings', desc: '系统设置' },
                { method: 'PUT', path: '/api/settings', desc: '保存系统设置' },
                { method: 'GET', path: '/api/auth/session', desc: '登录状态' },
                { method: 'POST', path: '/api/auth/login', desc: '登录' },
                { method: 'POST', path: '/api/auth/logout', desc: '退出登录' }
            ]
        }
    })
)

// 健康检查
app.get('/api/health', (c) =>
    c.json({
        code: 200,
        msg: 'success',
        data: {
            status: 'ok',
            time: new Date().toISOString()
        }
    })
)

// 随机用户（保留原示例接口）
app.get('/api/faker', (c) =>
    c.json({
        code: 200,
        msg: 'success',
        data: {
            name: faker.person.fullName(),
            city: faker.location.city(),
            street: faker.location.street(),
            email: faker.internet.email(),
            phone: faker.phone.number()
        }
    })
)

app.route('/api/users', users)
app.route('/api/menus', menus)
app.route('/api/dashboard', dashboard)
app.route('/api/roles', roles)
app.route('/api/logs', logs)
app.route('/api/profile', profile)
app.route('/api/settings', settings)
app.route('/api/auth', auth)

app.notFound((c: Context) => c.json({ code: 404, msg: '接口不存在', data: null }, 404))

app.onError((err, c) => {
    return c.json({ code: 500, msg: '服务器内部错误: ' + err.message, data: null }, 500)
})

export default app
