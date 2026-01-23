import { Hono } from 'hono'

const app = new Hono()

app.get('/api', (c) => {
  return c.json({
    code: 200,
    msg: 'success',
    data: {}
  })
})

app.notFound((c) => {
  return c.json({
    code: 404,
    msg: 'not found',
    data: {}
  })
})

export default app
