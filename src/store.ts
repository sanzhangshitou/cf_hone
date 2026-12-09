import { fakerZH_CN as faker } from '@faker-js/faker'

export type UserStatus = 0 | 1

export interface User {
    id: number
    name: string
    email: string
    phone: string
    department: string
    role: string
    status: UserStatus
    score: number
    createTime: string
}

export interface UserInput {
    name: string
    email: string
    phone: string
    department: string
    role: string
    status: UserStatus
    score: number
}

export interface ListParams {
    page: number
    limit: number
    keyword: string
    department: string
    status: string
    field: string
    order: string
}

export const DEPARTMENTS: string[] = ['技术部', '产品部', '设计部', '运营部', '市场部', '人事部']
export const ROLES: string[] = ['管理员', '编辑', '普通用户', '访客']
export const STATUS_OPTIONS = [
    { label: '启用', value: 1 },
    { label: '禁用', value: 0 }
]

const users: User[] = []
let nextId = 1

const pad = (n: number) => String(n).padStart(2, '0')

/** 统一的日期格式化（YYYY-MM-DD HH:mm:ss） */
export function formatDateTime(date: Date): string {
    return (
        [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-') +
        ' ' +
        [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join(':')
    )
}

function createSeedUser(): User {
    const id = nextId++
    // 随机生成最近 90 天内的创建时间
    const offset = faker.number.int({ min: 0, max: 90 * 24 * 60 * 60 })
    const createTime = new Date(Date.now() - offset * 1000)

    return {
        id,
        name: faker.person.fullName(),
        email: `u${id}_${faker.string.alphanumeric({ length: 8, casing: 'lower' })}@example.com`,
        phone: `1${faker.helpers.arrayElement(['3', '5', '6', '7', '8', '9'])}${faker.string.numeric(9)}`,
        department: faker.helpers.arrayElement(DEPARTMENTS),
        role: faker.helpers.arrayElement(ROLES),
        status: faker.number.int({ min: 0, max: 100 }) > 24 ? 1 : 0,
        score: faker.number.int({ min: 40, max: 100 }),
        createTime: formatDateTime(createTime)
    }
}

// 初始化演示数据（每个 Worker 实例启动时动态生成一次）
faker.seed(20261209)
for (let i = 0; i < 63; i++) {
    users.push(createSeedUser())
}

export function listUsers(params: ListParams): { list: User[]; total: number } {
    const keyword = params.keyword.trim().toLowerCase()
    const status = params.status.trim()

    let result = users.filter((user) => {
        const matchKeyword =
            !keyword ||
            user.name.toLowerCase().includes(keyword) ||
            user.email.toLowerCase().includes(keyword) ||
            user.phone.includes(keyword) ||
            user.department.toLowerCase().includes(keyword)
        const matchDepartment = !params.department || user.department === params.department
        const matchStatus = status === '' || String(user.status) === status
        return matchKeyword && matchDepartment && matchStatus
    })

    const sortable = ['id', 'name', 'score', 'createTime']
    const field = sortable.includes(params.field) ? params.field : 'createTime'
    const direction = params.order === 'asc' ? 1 : -1

    result = result.slice().sort((a, b) => {
        if (field === 'name') {
            return a.name.localeCompare(b.name, 'zh-CN') * direction
        }
        const left = a[field as 'id' | 'score' | 'createTime']
        const right = b[field as 'id' | 'score' | 'createTime']
        if (left === right) return a.id - b.id
        return (left > right ? 1 : -1) * direction
    })

    const total = result.length
    const start = (params.page - 1) * params.limit
    return { list: result.slice(start, start + params.limit), total }
}

export function getUserById(id: number): User | undefined {
    return users.find((user) => user.id === id)
}

export function createUser(input: UserInput): User {
    const user: User = {
        id: nextId++,
        ...input,
        createTime: formatDateTime(new Date())
    }
    users.unshift(user)
    return user
}

export function updateUser(id: number, input: UserInput): User | null {
    const index = users.findIndex((user) => user.id === id)
    if (index === -1) return null
    users[index] = { ...users[index], ...input }
    return users[index]
}

export function updateUserStatus(id: number, status: UserStatus): User | null {
    const user = users.find((item) => item.id === id)
    if (!user) return null
    user.status = status
    return user
}

export function deleteUser(id: number): boolean {
    const index = users.findIndex((user) => user.id === id)
    if (index === -1) return false
    users.splice(index, 1)
    return true
}

export function deleteUsers(ids: number[]): number {
    const idSet = new Set(ids)
    let deleted = 0
    for (let i = users.length - 1; i >= 0; i--) {
        if (idSet.has(users[i].id)) {
            users.splice(i, 1)
            deleted++
        }
    }
    return deleted
}

export function getStats() {
    const total = users.length
    const enabled = users.filter((user) => user.status === 1).length
    const today = formatDateTime(new Date()).slice(0, 10)
    const todayNew = users.filter((user) => user.createTime.startsWith(today)).length
    const avgScore = total
        ? Math.round(users.reduce((sum, user) => sum + user.score, 0) / total)
        : 0
    const departments = DEPARTMENTS.map((name) => ({
        name,
        count: users.filter((user) => user.department === name).length
    }))

    return {
        total,
        enabled,
        disabled: total - enabled,
        todayNew,
        avgScore,
        departments
    }
}

export function validateUserInput(input: unknown): { value?: UserInput; error?: string } {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        return { error: '请求体格式不正确' }
    }
    const body = input as Record<string, unknown>

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name) return { error: '姓名不能为空' }
    if (name.length > 20) return { error: '姓名长度不能超过 20 个字符' }

    const email = typeof body.email === 'string' ? body.email.trim() : ''
    if (!email) return { error: '邮箱不能为空' }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: '邮箱格式不正确' }

    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    if (!phone) return { error: '手机号不能为空' }
    if (!/^1[3-9]\d{9}$/.test(phone)) return { error: '手机号格式不正确' }

    const department = typeof body.department === 'string' ? body.department : ''
    if (!DEPARTMENTS.includes(department)) return { error: '部门不存在' }

    const role = typeof body.role === 'string' ? body.role : ''
    if (!ROLES.includes(role)) return { error: '角色不存在' }

    const status = body.status === undefined ? 1 : Number(body.status)
    if (status !== 0 && status !== 1) return { error: '状态只能是 0 或 1' }

    const score = body.score === undefined || body.score === '' ? 60 : Number(body.score)
    if (!Number.isFinite(score) || score < 0 || score > 100) {
        return { error: '评分必须是 0 - 100 之间的数字' }
    }

    return {
        value: {
            name,
            email,
            phone,
            department,
            role,
            status: status as UserStatus,
            score: Math.round(score)
        }
    }
}
