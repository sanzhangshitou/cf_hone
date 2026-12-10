import { Hono } from 'hono'
import { changePassword, getProfile, updateProfile } from '../store'
import { fail, ok, readJson } from './helpers'

const profile = new Hono()

profile.get('/', (c) => ok(c, getProfile()))

profile.put('/', async (c) => {
    const body = await readJson(c)
    if (!body) return fail(c, '请求体必须是合法的 JSON 对象')

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name) return fail(c, '姓名不能为空')
    if (name.length > 20) return fail(c, '姓名长度不能超过 20 个字符')

    const email = typeof body.email === 'string' ? body.email.trim() : ''
    if (!email) return fail(c, '邮箱不能为空')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(c, '邮箱格式不正确')

    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    if (!phone) return fail(c, '手机号不能为空')
    if (!/^1[3-9]\d{9}$/.test(phone)) return fail(c, '手机号格式不正确')

    const bio = typeof body.bio === 'string' ? body.bio.trim() : ''
    if (bio.length > 120) return fail(c, '个人简介不能超过 120 个字符')

    return ok(c, updateProfile({ name, email, phone, bio }), '个人资料已更新')
})

profile.put('/password', async (c) => {
    const body = await readJson(c)
    if (!body) return fail(c, '请求体必须是合法的 JSON 对象')

    const oldPassword = typeof body.oldPassword === 'string' ? body.oldPassword : ''
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''
    if (!oldPassword || !newPassword) return fail(c, '请输入原密码和新密码')
    if (newPassword.length < 6 || newPassword.length > 32) {
        return fail(c, '新密码长度需要在 6 - 32 个字符之间')
    }

    const result = changePassword(oldPassword, newPassword)
    if (!result.ok) return fail(c, result.error || '密码修改失败')

    return ok(c, null, '密码修改成功')
})

export default profile
