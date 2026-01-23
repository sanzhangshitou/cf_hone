import { Hono, Context } from 'hono'

const app = new Hono()

app.get('/api', (c: Context) => {
    return c.json({
        code: 200,
        msg: 'success',
        data: {}
    })
})

app.notFound((c: Context) => {
    return c.json({
        code: 404,
        msg: 'not found',
        data: {}
    })
})

export default app
