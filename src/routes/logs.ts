import { Hono } from 'hono'
import { LOG_ACTION_OPTIONS, clearLogs, listLogs } from '../store'
import { ok, readPagination } from './helpers'

const logs = new Hono()

logs.get('/', (c) => {
    const { page, limit } = readPagination(c)
    const result = listLogs({
        page,
        limit,
        keyword: (c.req.query('keyword') || '').trim(),
        action: c.req.query('action') || ''
    })

    return ok(c, { ...result, page, limit })
})

logs.get('/actions', (c) => ok(c, LOG_ACTION_OPTIONS))

logs.delete('/', (c) => {
    const deleted = clearLogs()
    return ok(c, { deleted }, `已清空 ${deleted} 条日志`)
})

export default logs
