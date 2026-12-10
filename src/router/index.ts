import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { loggedIn } from '@/stores/app'

const routes: RouteRecordRaw[] = [
    {
        path: '/login',
        name: 'login',
        component: () => import('@/views/LoginView.vue'),
        meta: { title: '登录' }
    },
    {
        path: '/',
        component: () => import('@/layouts/AdminLayout.vue'),
        meta: { requiresAuth: true },
        children: [
            { path: '', redirect: '/dashboard' },
            {
                path: 'dashboard',
                name: 'dashboard',
                component: () => import('@/views/DashboardView.vue'),
                meta: { title: '工作台' }
            },
            {
                path: 'users',
                name: 'users',
                component: () => import('@/views/UsersView.vue'),
                meta: { title: '用户管理' }
            },
            {
                path: 'roles',
                name: 'roles',
                component: () => import('@/views/RolesView.vue'),
                meta: { title: '角色权限' }
            },
            {
                path: 'logs',
                name: 'logs',
                component: () => import('@/views/LogsView.vue'),
                meta: { title: '操作日志' }
            },
            {
                path: 'settings',
                name: 'settings',
                component: () => import('@/views/SettingsView.vue'),
                meta: { title: '系统设置' }
            },
            {
                path: 'profile',
                name: 'profile',
                component: () => import('@/views/ProfileView.vue'),
                meta: { title: '个人中心' }
            }
        ]
    },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

router.beforeEach((to) => {
    if (to.matched.some((record) => record.meta.requiresAuth) && !loggedIn.value) {
        return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.name === 'login' && loggedIn.value) {
        return { name: 'dashboard' }
    }
})

export default router
