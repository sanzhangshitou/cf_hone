import { ref } from 'vue'
import type { Profile } from '@/types'

const AUTH_KEY = 'hono-vue-admin-auth'

export const loggedIn = ref(localStorage.getItem(AUTH_KEY) === '1')
export const profile = ref<Profile | null>(null)
export const siteName = ref('Hono · Vue Admin')
export const footerText = ref('Hono + Vue 3 + Element Plus 前后端分离示例')

export function setLoggedIn(value: boolean) {
    loggedIn.value = value
    if (value) {
        localStorage.setItem(AUTH_KEY, '1')
    } else {
        localStorage.removeItem(AUTH_KEY)
    }
}

export function setProfile(value: Profile | null) {
    profile.value = value
}
