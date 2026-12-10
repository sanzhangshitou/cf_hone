import { Hono } from 'hono'
import { getMenus } from '../store'
import { ok } from './helpers'

const menus = new Hono()

menus.get('/', (c) => ok(c, getMenus()))

export default menus
