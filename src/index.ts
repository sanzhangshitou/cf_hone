import { Hono, Context } from 'hono'
import { faker } from '@faker-js/faker';
const app = new Hono()

app.all('/api', (c: Context) => {
    return c.json({
        code: 200,
        msg: 'success',
        data: {
            name: faker.person.fullName(),
            city: faker.location.city(),
            street: faker.location.street(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
        }
    })
})

app.get('/api/faker', (c: Context) => {
    return c.json({
        code: 200,
        msg: 'success',
        data: {
            name: faker.person.fullName(),
            city: faker.location.city(),
            street: faker.location.street(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
        }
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
