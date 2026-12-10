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

export interface UserListResult {
    list: User[]
    total: number
    page: number
    limit: number
}

export interface OptionItem {
    label: string
    value: number
}

export interface UserOptions {
    departments: string[]
    roles: string[]
    statuses: OptionItem[]
}

export interface DepartmentStat {
    name: string
    count: number
}

export interface Stats {
    total: number
    enabled: number
    disabled: number
    todayNew: number
    avgScore: number
    departments: DepartmentStat[]
}

export interface TrendPoint {
    date: string
    count: number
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

export interface LogListResult {
    list: OperationLog[]
    total: number
    page: number
    limit: number
}

export interface LogActionOption {
    value: string
    label: string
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
    userCount: number
}

export interface RoleData {
    roles: Role[]
    permissionGroups: PermissionGroup[]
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

export interface SettingsData {
    settings: SiteSettings
    defaults: SiteSettings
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

export interface Menus {
    top: MenuItem[]
    side: MenuGroup[]
}

export interface DashboardData {
    stats: Stats
    trend: TrendPoint[]
    recentLogs: OperationLog[]
    roles: { name: string; count: number }[]
}

export interface Session {
    loggedIn: boolean
    user: Profile
}

export interface ApiResponse<T> {
    code: number
    msg: string
    data: T
}
