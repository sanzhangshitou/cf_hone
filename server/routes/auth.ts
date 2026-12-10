import { Hono } from 'hono'
import { getSession, login, logout } from '../store'
import { fail, ok, readJson } from './helpers'

const auth = new Hono()

auth.get('/session', (c) => ok(c, getSession()))

auth.post('/login', async (c) => {
    const body = await readJson(c)
    if (!body) return fail(c, '请求体必须是合法的 JSON 对象')

    const username = typeof body.username === 'string' ? body.username.trim() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    if (!username || !password) return fail(c, '请输入账号和密码')

    const result = login(username, password)
    if (!result.ok) return fail(c, result.error || '登录失败')

    return ok(c, result.profile, '登录成功')
})

auth.post('/logout', (c) => {
    logout()
    return ok(c, null, '已退出登录')
})

export default auth
