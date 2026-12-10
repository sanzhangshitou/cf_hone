import type {
    ApiResponse,
    DashboardData,
    LogActionOption,
    LogListResult,
    Menus,
    Profile,
    Role,
    RoleData,
    Session,
    SettingsData,
    SiteSettings,
    User,
    UserInput,
    UserListResult,
    UserOptions
} from '@/types'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
    let response: Response
    try {
        response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json'
            },
            ...init
        })
    } catch {
        throw new Error('网络异常，请稍后重试')
    }

    let payload: ApiResponse<T>
    try {
        payload = (await response.json()) as ApiResponse<T>
    } catch {
        throw new Error('服务端返回了非 JSON 数据')
    }

    if (payload.code !== 200) {
        throw new Error(payload.msg || '请求失败')
    }

    return payload.data
}

function buildQuery(params: Record<string, string | number | undefined>): string {
    const search = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
            search.set(key, String(value))
        }
    })
    const query = search.toString()
    return query ? `?${query}` : ''
}

export const api = {
    menus: () => request<Menus>('/api/menus'),
    dashboard: () => request<DashboardData>('/api/dashboard'),

    userOptions: () => request<UserOptions>('/api/users/options'),
    users: (params: {
        page: number
        limit: number
        keyword?: string
        department?: string
        status?: string
    }) => request<UserListResult>(`/api/users${buildQuery(params)}`),
    createUser: (body: UserInput) =>
        request<User>('/api/users', { method: 'POST', body: JSON.stringify(body) }),
    updateUser: (id: number, body: UserInput) =>
        request<User>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    deleteUser: (id: number) => request<{ id: number }>(`/api/users/${id}`, { method: 'DELETE' }),
    updateUserStatus: (id: number, status: 0 | 1) =>
        request<User>(`/api/users/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        }),
    batchDeleteUsers: (ids: number[]) =>
        request<{ deleted: number }>('/api/users/batch-delete', {
            method: 'POST',
            body: JSON.stringify({ ids })
        }),

    roles: () => request<RoleData>('/api/roles'),
    updateRolePermissions: (id: number, permissions: string[]) =>
        request<Role>(`/api/roles/${id}/permissions`, {
            method: 'PUT',
            body: JSON.stringify({ permissions })
        }),

    logActions: () => request<LogActionOption[]>('/api/logs/actions'),
    logs: (params: { page: number; limit: number; keyword?: string; action?: string }) =>
        request<LogListResult>(`/api/logs${buildQuery(params)}`),
    clearLogs: () =>
        request<{ deleted: number }>('/api/logs', {
            method: 'DELETE'
        }),

    profile: () => request<Profile>('/api/profile'),
    updateProfile: (body: Pick<Profile, 'name' | 'email' | 'phone' | 'bio'>) =>
        request<Profile>('/api/profile', { method: 'PUT', body: JSON.stringify(body) }),
    changePassword: (oldPassword: string, newPassword: string) =>
        request<null>('/api/profile/password', {
            method: 'PUT',
            body: JSON.stringify({ oldPassword, newPassword })
        }),

    settings: () => request<SettingsData>('/api/settings'),
    updateSettings: (body: SiteSettings) =>
        request<SiteSettings>('/api/settings', { method: 'PUT', body: JSON.stringify(body) }),

    session: () => request<Session>('/api/auth/session'),
    login: (username: string, password: string) =>
        request<Profile>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        }),
    logout: () =>
        request<null>('/api/auth/logout', {
            method: 'POST'
        })
}
