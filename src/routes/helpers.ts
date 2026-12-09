import type { Context } from 'hono'

export function ok(c: Context, data: unknown, msg = 'success') {
    return c.json({ code: 200, msg, data })
}

export function fail(c: Context, msg: string, code: 400 | 404 | 500 = 400) {
    return c.json({ code, msg, data: null }, code)
}

export async function readJson(c: Context): Promise<Record<string, unknown> | null> {
    try {
        const body = await c.req.json()
        return body && typeof body === 'object' && !Array.isArray(body) ? body : null
    } catch {
        return null
    }
}

export function parseId(value: string | undefined): number | null {
    const id = Number(value)
    return Number.isInteger(id) && id > 0 ? id : null
}

export function readPagination(c: Context, defaultLimit = 10): { page: number; limit: number } {
    const page = Math.max(1, Number(c.req.query('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(c.req.query('limit')) || defaultLimit))
    return { page, limit }
}
