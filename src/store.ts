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

export interface OperationLog {
    id: number
    action: string
    actionText: string
    operator: string
    target: string
    detail: string
    ip: string
    createTime: string
}

export interface LogListParams {
    page: number
    limit: number
    keyword: string
    action: string
}

export interface PermissionItem {
    key: string
    label: string
}

export interface PermissionGroup {
    group: string
    items: PermissionItem[]
}

export interface Role {
    id: number
    name: string
    description: string
    permissions: string[]
    builtin: boolean
}

export interface RoleWithCount extends Role {
    userCount: number
}

export interface Profile {
    id: number
    username: string
    name: string
    email: string
    phone: string
    department: string
    role: string
    bio: string
    color: string
    joinTime: string
    lastLogin: string
}

export interface SiteSettings {
    siteName: string
    defaultPageSize: number
    enableRegister: boolean
    maintenanceMode: boolean
    noticeEmail: string
    footerText: string
}

export interface MenuItem {
    id: string
    title: string
    view?: string
    icon?: string
    url?: string
}

export interface MenuGroup {
    id: string
    title: string
    icon: string
    children: MenuItem[]
}

export const DEPARTMENTS: string[] = ['技术部', '产品部', '设计部', '运营部', '市场部', '人事部']
export const STATUS_OPTIONS = [
    { label: '启用', value: 1 },
    { label: '禁用', value: 0 }
]

export const PERMISSION_GROUPS: PermissionGroup[] = [
    {
        group: '用户管理',
        items: [
            { key: 'user:view', label: '查看用户' },
            { key: 'user:create', label: '新增用户' },
            { key: 'user:update', label: '编辑用户' },
            { key: 'user:status', label: '启用 / 禁用' },
            { key: 'user:delete', label: '删除用户' }
        ]
    },
    {
        group: '角色权限',
        items: [
            { key: 'role:view', label: '查看角色' },
            { key: 'role:update', label: '配置权限' }
        ]
    },
    {
        group: '系统管理',
        items: [
            { key: 'log:view', label: '查看日志' },
            { key: 'log:clear', label: '清空日志' },
            { key: 'setting:view', label: '查看设置' },
            { key: 'setting:update', label: '修改设置' }
        ]
    }
]

export const PERMISSION_KEYS: string[] = PERMISSION_GROUPS.reduce<string[]>(
    (keys, group) => keys.concat(group.items.map((item) => item.key)),
    []
)

const roleStore: Role[] = [
    {
        id: 1,
        name: '管理员',
        description: '拥有全部管理权限，可维护用户、角色与系统配置',
        permissions: [...PERMISSION_KEYS],
        builtin: true
    },
    {
        id: 2,
        name: '编辑',
        description: '可维护用户资料与内容，但不能删除用户或修改系统设置',
        permissions: ['user:view', 'user:create', 'user:update', 'role:view', 'log:view'],
        builtin: true
    },
    {
        id: 3,
        name: '普通用户',
        description: '仅可查看用户列表与统计数据',
        permissions: ['user:view'],
        builtin: true
    },
    {
        id: 4,
        name: '访客',
        description: '只读访问演示数据，适合对外展示',
        permissions: ['user:view'],
        builtin: true
    }
]

export const ROLES: string[] = roleStore.map((role) => role.name)

export const LOG_ACTION_OPTIONS = [
    { value: 'create', label: '新增用户' },
    { value: 'update', label: '编辑用户' },
    { value: 'status', label: '状态变更' },
    { value: 'delete', label: '删除用户' },
    { value: 'role', label: '角色权限' },
    { value: 'settings', label: '系统设置' },
    { value: 'profile', label: '个人资料' },
    { value: 'password', label: '修改密码' },
    { value: 'login', label: '登录' },
    { value: 'logout', label: '退出登录' },
    { value: 'system', label: '系统事件' }
]

export const TOP_MENUS: MenuItem[] = [
    { id: 'workbench', title: '工作台', view: 'workbench' },
    { id: 'users', title: '用户管理', view: 'users' },
    { id: 'settings', title: '系统设置', view: 'settings' }
]

export const SIDE_MENUS: MenuGroup[] = [
    {
        id: 'data',
        title: '数据管理',
        icon: 'layui-icon-console',
        children: [
            { id: 'users', title: '用户列表', view: 'users', icon: 'layui-icon-user' },
            { id: 'roles', title: '角色权限', view: 'roles', icon: 'layui-icon-set' },
            { id: 'logs', title: '操作日志', view: 'logs', icon: 'layui-icon-log' }
        ]
    },
    {
        id: 'system',
        title: '系统管理',
        icon: 'layui-icon-set',
        children: [
            { id: 'workbench', title: '工作台', view: 'workbench', icon: 'layui-icon-home' },
            { id: 'settings', title: '系统设置', view: 'settings', icon: 'layui-icon-set' },
            { id: 'profile', title: '个人中心', view: 'profile', icon: 'layui-icon-username' }
        ]
    },
    {
        id: 'api',
        title: '接口中心',
        icon: 'layui-icon-link',
        children: [
            { id: 'api-index', title: '接口索引', url: '/api', icon: 'layui-icon-form' },
            { id: 'api-users', title: '用户接口', url: '/api/users', icon: 'layui-icon-user' },
            {
                id: 'api-stats',
                title: '统计数据',
                url: '/api/users/stats',
                icon: 'layui-icon-chart'
            }
        ]
    }
]

export const DEFAULT_SETTINGS: SiteSettings = {
    siteName: 'Hono · Layui Admin',
    defaultPageSize: 10,
    enableRegister: true,
    maintenanceMode: false,
    noticeEmail: 'admin@example.com',
    footerText: 'Hono + Layui 前后端联动示例 · 数据由服务端动态生成与维护'
}

let siteSettings: SiteSettings = { ...DEFAULT_SETTINGS }

const pad = (n: number) => String(n).padStart(2, '0')

/** 统一的日期格式化（YYYY-MM-DD HH:mm:ss） */
export function formatDateTime(date: Date): string {
    return (
        [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-') +
        ' ' +
        [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join(':')
    )
}

const currentProfile: Profile = {
    id: 1,
    username: 'admin',
    name: 'Hono Admin',
    email: 'admin@example.com',
    phone: '13800138000',
    department: '技术部',
    role: '管理员',
    bio: '负责平台运营与用户管理，专注前后端联动实践。',
    color: 'blue',
    joinTime: '2025-01-08 09:30:00',
    lastLogin: formatDateTime(new Date())
}

let currentPassword = 'admin123'
let loggedIn = true

const users: User[] = []
let nextId = 1

const logs: OperationLog[] = []
let nextLogId = 1

function addLog(input: {
    action: string
    actionText: string
    operator?: string
    target: string
    detail: string
    ip?: string
    createTime?: string
}): OperationLog {
    const log: OperationLog = {
        id: nextLogId++,
        action: input.action,
        actionText: input.actionText,
        operator: input.operator || currentProfile.name,
        target: input.target,
        detail: input.detail,
        ip: input.ip || '127.0.0.1',
        createTime: input.createTime || formatDateTime(new Date())
    }
    logs.unshift(log)
    if (logs.length > 500) logs.length = 500
    return log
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

// 初始化操作日志（按时间从早到晚写入，最终展示为最新在前）
const seedLogs = [
    {
        action: 'system',
        actionText: '系统初始化',
        operator: '系统',
        target: '演示数据',
        detail: `生成 ${users.length} 位演示用户与默认配置`,
        minutes: 180
    },
    {
        action: 'role',
        actionText: '配置角色权限',
        operator: 'Hono Admin',
        target: '编辑',
        detail: '配置编辑角色的用户与日志查看权限',
        minutes: 120
    },
    {
        action: 'settings',
        actionText: '更新系统设置',
        operator: 'Hono Admin',
        target: '系统设置',
        detail: '调整默认分页与通知邮箱',
        minutes: 60
    },
    {
        action: 'create',
        actionText: '新增用户',
        operator: 'Hono Admin',
        target: users[0] ? users[0].name : '示例用户',
        detail: '通过用户管理页面新增用户',
        minutes: 35
    },
    {
        action: 'status',
        actionText: '启用用户',
        operator: 'Hono Admin',
        target: users[1] ? users[1].name : '示例用户',
        detail: '将用户状态变更为启用',
        minutes: 12
    },
    {
        action: 'login',
        actionText: '登录系统',
        operator: 'Hono Admin',
        target: 'Hono Admin',
        detail: '账号登录成功',
        minutes: 5
    }
]

seedLogs.forEach((item) => {
    addLog({
        action: item.action,
        actionText: item.actionText,
        operator: item.operator,
        target: item.target,
        detail: item.detail,
        createTime: formatDateTime(new Date(Date.now() - item.minutes * 60 * 1000))
    })
})

export function getMenus(): { top: MenuItem[]; side: MenuGroup[] } {
    return { top: TOP_MENUS, side: SIDE_MENUS }
}

export function getProfile(): Profile {
    return { ...currentProfile }
}

export function updateProfile(input: Pick<Profile, 'name' | 'email' | 'phone' | 'bio'>): Profile {
    currentProfile.name = input.name
    currentProfile.email = input.email
    currentProfile.phone = input.phone
    currentProfile.bio = input.bio
    addLog({
        action: 'profile',
        actionText: '更新个人资料',
        target: currentProfile.name,
        detail: '修改姓名、联系方式或个人简介'
    })
    return { ...currentProfile }
}

export function changePassword(
    oldPassword: string,
    newPassword: string
): { ok: boolean; error?: string } {
    if (oldPassword !== currentPassword) {
        return { ok: false, error: '原密码不正确' }
    }
    if (newPassword === oldPassword) {
        return { ok: false, error: '新密码不能与原密码相同' }
    }
    currentPassword = newPassword
    addLog({
        action: 'password',
        actionText: '修改密码',
        target: currentProfile.name,
        detail: '账号密码已更新'
    })
    return { ok: true }
}

export function login(
    username: string,
    password: string
): { ok: boolean; error?: string; profile?: Profile } {
    if (username !== currentProfile.username || password !== currentPassword) {
        return { ok: false, error: '账号或密码错误' }
    }
    loggedIn = true
    currentProfile.lastLogin = formatDateTime(new Date())
    addLog({
        action: 'login',
        actionText: '登录系统',
        target: currentProfile.name,
        detail: '账号登录成功'
    })
    return { ok: true, profile: { ...currentProfile } }
}

export function logout(): void {
    loggedIn = false
    addLog({
        action: 'logout',
        actionText: '退出登录',
        target: currentProfile.name,
        detail: '账号退出系统'
    })
}

export function getSession(): { loggedIn: boolean; user: Profile } {
    return { loggedIn, user: { ...currentProfile } }
}

export function getSettings(): SiteSettings {
    return { ...siteSettings }
}

export function updateSettings(input: SiteSettings): SiteSettings {
    siteSettings = { ...input }
    addLog({
        action: 'settings',
        actionText: '更新系统设置',
        target: '系统设置',
        detail: `站点名称：${input.siteName}`
    })
    return { ...siteSettings }
}

export function getRoles(): RoleWithCount[] {
    return roleStore.map((role) => ({
        ...role,
        permissions: [...role.permissions],
        userCount: users.filter((user) => user.role === role.name).length
    }))
}

export function updateRolePermissions(id: number, permissions: string[]): Role | null {
    const role = roleStore.find((item) => item.id === id)
    if (!role) return null

    role.permissions = Array.from(
        new Set(permissions.filter((key) => PERMISSION_KEYS.includes(key)))
    )
    addLog({
        action: 'role',
        actionText: '配置角色权限',
        target: role.name,
        detail: `更新为 ${role.permissions.length} 项权限`
    })
    return { ...role, permissions: [...role.permissions] }
}

export function listLogs(params: LogListParams): { list: OperationLog[]; total: number } {
    const keyword = params.keyword.trim().toLowerCase()
    const filtered = logs.filter((log) => {
        const matchAction = !params.action || log.action === params.action
        const matchKeyword =
            !keyword ||
            [log.operator, log.target, log.detail, log.actionText].some((value) =>
                value.toLowerCase().includes(keyword)
            )
        return matchAction && matchKeyword
    })

    const start = (params.page - 1) * params.limit
    return { list: filtered.slice(start, start + params.limit), total: filtered.length }
}

export function clearLogs(): number {
    const deleted = logs.length
    logs.length = 0
    if (deleted > 0) {
        addLog({
            action: 'system',
            actionText: '清空日志',
            target: '操作日志',
            detail: `清空 ${deleted} 条历史日志`
        })
    }
    return deleted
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
    addLog({
        action: 'create',
        actionText: '新增用户',
        target: user.name,
        detail: `新增用户（${user.department} / ${user.role}）`
    })
    return user
}

export function updateUser(id: number, input: UserInput): User | null {
    const index = users.findIndex((user) => user.id === id)
    if (index === -1) return null
    users[index] = { ...users[index], ...input }
    addLog({
        action: 'update',
        actionText: '编辑用户',
        target: users[index].name,
        detail: `更新用户资料（${users[index].department} / ${users[index].role}）`
    })
    return users[index]
}

export function updateUserStatus(id: number, status: UserStatus): User | null {
    const user = users.find((item) => item.id === id)
    if (!user) return null
    user.status = status
    addLog({
        action: 'status',
        actionText: status === 1 ? '启用用户' : '禁用用户',
        target: user.name,
        detail: `用户状态变更为${status === 1 ? '启用' : '禁用'}`
    })
    return user
}

export function deleteUser(id: number): boolean {
    const index = users.findIndex((user) => user.id === id)
    if (index === -1) return false
    const [removed] = users.splice(index, 1)
    addLog({
        action: 'delete',
        actionText: '删除用户',
        target: removed.name,
        detail: `删除用户（${removed.department} / ${removed.role}）`
    })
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
    if (deleted > 0) {
        addLog({
            action: 'delete',
            actionText: '批量删除用户',
            target: `${deleted} 位用户`,
            detail: `批量删除 ${deleted} 位用户`
        })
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

export function getDashboard() {
    const stats = getStats()
    const now = new Date()
    const trend = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(now)
        date.setDate(now.getDate() - (6 - index))
        const key = formatDateTime(date).slice(0, 10)
        return {
            date: key.slice(5),
            count: users.filter((user) => user.createTime.startsWith(key)).length
        }
    })

    return {
        stats,
        trend,
        recentLogs: logs.slice(0, 6),
        roles: roleStore.map((role) => ({
            name: role.name,
            count: users.filter((user) => user.role === role.name).length
        }))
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
