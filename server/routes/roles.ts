import { Hono } from 'hono'
import { PERMISSION_GROUPS, getRoles, updateRolePermissions } from '../store'
import { fail, ok, parseId, readJson } from './helpers'

const roles = new Hono()

roles.get('/', (c) => ok(c, { roles: getRoles(), permissionGroups: PERMISSION_GROUPS }))

roles.put('/:id/permissions', async (c) => {
    const id = parseId(c.req.param('id'))
    if (!id) return fail(c, '无效的角色 ID')

    const body = await readJson(c)
    if (!body) return fail(c, '请求体必须是合法的 JSON 对象')
    if (!Array.isArray(body.permissions)) return fail(c, 'permissions 必须是数组')

    const permissions = body.permissions.filter((item): item is string => typeof item === 'string')
    const role = updateRolePermissions(id, permissions)
    if (!role) return fail(c, '角色不存在', 404)

    return ok(c, role, '角色权限已保存')
})

export default roles
