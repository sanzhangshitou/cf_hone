import { Hono } from 'hono'
import { getDashboard } from '../store'
import { ok } from './helpers'

const dashboard = new Hono()

dashboard.get('/', (c) => ok(c, getDashboard()))

export default dashboard
