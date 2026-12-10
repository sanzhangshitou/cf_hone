import { Hono } from 'hono'
import { DEFAULT_SETTINGS, getSettings, updateSettings, type SiteSettings } from '../store'
import { fail, ok, readJson } from './helpers'

const settings = new Hono()

function parseSettings(body: Record<string, unknown>): {
    value?: SiteSettings
    error?: string
} {
    const siteName = typeof body.siteName === 'string' ? body.siteName.trim() : ''
    if (!siteName) return { error: '站点名称不能为空' }
    if (siteName.length > 30) return { error: '站点名称不能超过 30 个字符' }

    const defaultPageSize = Number(body.defaultPageSize)
    if (![10, 20, 50, 100].includes(defaultPageSize)) {
        return { error: '默认分页只能是 10 / 20 / 50 / 100' }
    }

    if (typeof body.enableRegister !== 'boolean' || typeof body.maintenanceMode !== 'boolean') {
        return { error: '功能开关参数不正确' }
    }

    const noticeEmail = typeof body.noticeEmail === 'string' ? body.noticeEmail.trim() : ''
    if (noticeEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(noticeEmail)) {
        return { error: '通知邮箱格式不正确' }
    }

    const footerText = typeof body.footerText === 'string' ? body.footerText.trim() : ''
    if (footerText.length > 60) return { error: '页脚文案不能超过 60 个字符' }

    return {
        value: {
            siteName,
            defaultPageSize,
            enableRegister: body.enableRegister,
            maintenanceMode: body.maintenanceMode,
            noticeEmail,
            footerText
        }
    }
}

settings.get('/', (c) => ok(c, { settings: getSettings(), defaults: DEFAULT_SETTINGS }))

settings.put('/', async (c) => {
    const body = await readJson(c)
    if (!body) return fail(c, '请求体必须是合法的 JSON 对象')

    const { value, error } = parseSettings(body)
    if (!value) return fail(c, error || '参数校验失败')

    return ok(c, updateSettings(value), '设置已保存')
})

export default settings
