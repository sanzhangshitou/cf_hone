import { Hono, type Context } from 'hono'
import {
    DEPARTMENTS,
    ROLES,
    STATUS_OPTIONS,
    createUser,
    deleteUser,
    deleteUsers,
    getStats,
    getUserById,
    listUsers,
    updateUser,
    updateUserStatus,
    validateUserInput,
    type UserStatus
} from '../store'

const users = new Hono()

const ok = (c: Context, data: unknown, msg = 'success') => c.json({ code: 200, msg, data })
const fail = (c: Context, msg: string, code: 400 | 404 | 500 = 400) =>
    c.json({ code, msg, data: null }, code)

const parseId = (value: string | undefined): number | null => {
    const id = Number(value)
    return Number.isInteger(id) && id > 0 ? id : null
}

async function readJson(c: Context): Promise<Record<string, unknown> | null> {
    try {
        const body = await c.req.json()
        return body && typeof body === 'object' && !Array.isArray(body) ? body : null
    } catch {
        return null
    }
}

// 列表：分页 / 关键词 / 部门 / 状态 / 排序
users.get('/', (c) => {
    const page = Math.max(1, Number(c.req.query('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(c.req.query('limit')) || 10))

    const result = listUsers({
        page,
        limit,
        keyword: (c.req.query('keyword') || '').trim(),
        department: c.req.query('department') || '',
        status: c.req.query('status') ?? '',
        field: c.req.query('field') || '',
        order: c.req.query('order') || ''
    })

    return ok(c, { ...result, page, limit })
})

// 统计数据
users.get('/stats', (c) => ok(c, getStats()))

// 表单下拉选项
users.get('/options', (c) =>
    ok(c, {
        departments: DEPARTMENTS,
        roles: ROLES,
        statuses: STATUS_OPTIONS
    })
)

// 批量删除
users.post('/batch-delete', async (c) => {
    const body = await readJson(c)
    const rawIds = body && Array.isArray(body.ids) ? body.ids : []
    const ids = rawIds
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0)

    if (!ids.length) return fail(c, '请选择要删除的用户')

    const deleted = deleteUsers(ids)
    if (!deleted) return fail(c, '选中的用户不存在或已被删除', 404)

    return ok(c, { deleted }, `已删除 ${deleted} 位用户`)
})

// 详情
users.get('/:id', (c) => {
    const id = parseId(c.req.param('id'))
    if (!id) return fail(c, '无效的用户 ID')

    const user = getUserById(id)
    if (!user) return fail(c, '用户不存在', 404)

    return ok(c, user)
})

// 新增
users.post('/', async (c) => {
    const body = await readJson(c)
    if (!body) return fail(c, '请求体必须是合法的 JSON 对象')

    const { value, error } = validateUserInput(body)
    if (!value) return fail(c, error || '参数校验失败')

    return ok(c, createUser(value), '创建成功')
})

// 更新
users.put('/:id', async (c) => {
    const id = parseId(c.req.param('id'))
    if (!id) return fail(c, '无效的用户 ID')

    const body = await readJson(c)
    if (!body) return fail(c, '请求体必须是合法的 JSON 对象')

    const { value, error } = validateUserInput(body)
    if (!value) return fail(c, error || '参数校验失败')

    const user = updateUser(id, value)
    if (!user) return fail(c, '用户不存在', 404)

    return ok(c, user, '更新成功')
})

// 启用 / 禁用
users.patch('/:id/status', async (c) => {
    const id = parseId(c.req.param('id'))
    if (!id) return fail(c, '无效的用户 ID')

    const body = await readJson(c)
    const status = Number(body?.status)
    if (status !== 0 && status !== 1) return fail(c, 'status 只能是 0 或 1')

    const user = updateUserStatus(id, status as UserStatus)
    if (!user) return fail(c, '用户不存在', 404)

    return ok(c, user, status === 1 ? '已启用' : '已禁用')
})

// 删除
users.delete('/:id', (c) => {
    const id = parseId(c.req.param('id'))
    if (!id) return fail(c, '无效的用户 ID')

    if (!deleteUser(id)) return fail(c, '用户不存在', 404)

    return ok(c, { id }, '删除成功')
})

export default users
