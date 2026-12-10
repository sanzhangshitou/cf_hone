<script setup lang="ts">
import {
    ArrowDown,
    Connection,
    DataLine,
    Document,
    Expand,
    Fold,
    HomeFilled,
    Key,
    Link,
    Monitor,
    Setting,
    User,
    UserFilled
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { footerText, profile, setLoggedIn, setProfile, siteName } from '@/stores/app'
import type { Menus } from '@/types'

const route = useRoute()
const router = useRouter()

const menus = ref<Menus>({ top: [], side: [] })
const collapsed = ref(false)
const ready = ref(false)

const iconMap = {
    DataLine,
    User,
    Key,
    Document,
    HomeFilled,
    Setting,
    UserFilled,
    Link,
    Monitor,
    Connection
}

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => String(route.meta.title || '工作台'))

watch(
    [siteName, () => route.meta.title],
    ([name, title]) => {
        document.title = title ? `${name} · ${title}` : name
    },
    { immediate: true }
)
const displayName = computed(() => profile.value?.name || profile.value?.username || '未登录')
const initial = computed(() => displayName.value.slice(0, 1))

function iconOf(name?: string) {
    return name ? iconMap[name as keyof typeof iconMap] : undefined
}

function handleSelect(index: string) {
    if (index.startsWith('/api')) {
        window.open(index, '_blank')
        return
    }
    if (route.path !== index) {
        router.push(index)
    }
}

async function handleCommand(command: string) {
    if (command === 'profile') {
        router.push('/profile')
        return
    }
    if (command !== 'logout') return

    try {
        await ElMessageBox.confirm('确定退出当前账号吗？', '退出登录', {
            type: 'warning',
            confirmButtonText: '退出',
            cancelButtonText: '取消'
        })
    } catch {
        return
    }

    try {
        await api.logout()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '退出登录失败')
    }

    setLoggedIn(false)
    setProfile(null)
    ElMessage.success('已退出登录')
    router.push('/login')
}

onMounted(async () => {
    if (window.innerWidth < 900) {
        collapsed.value = true
    }

    try {
        const [menuData, settingsData, profileData] = await Promise.all([
            api.menus(),
            api.settings(),
            api.profile()
        ])
        menus.value = menuData
        siteName.value = settingsData.settings.siteName
        footerText.value = settingsData.settings.footerText
        setProfile(profileData)
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '初始化数据加载失败')
    } finally {
        ready.value = true
    }
})
</script>

<template>
    <el-container class="admin-shell">
        <el-aside :width="collapsed ? '64px' : '220px'" class="admin-aside">
            <div class="brand" @click="router.push('/dashboard')">
                <span class="brand-logo">H</span>
                <span v-show="!collapsed" class="brand-text">{{ siteName }}</span>
            </div>

            <el-menu
                :default-active="activeMenu"
                :collapse="collapsed"
                :collapse-transition="false"
                class="admin-menu"
                @select="handleSelect"
            >
                <el-sub-menu v-for="group in menus.side" :key="group.id" :index="group.id">
                    <template #title>
                        <el-icon v-if="iconOf(group.icon)">
                            <component :is="iconOf(group.icon)" />
                        </el-icon>
                        <span>{{ group.title }}</span>
                    </template>

                    <el-menu-item
                        v-for="item in group.children"
                        :key="item.id"
                        :index="item.url || '/' + item.view"
                    >
                        <el-icon v-if="iconOf(item.icon)">
                            <component :is="iconOf(item.icon)" />
                        </el-icon>
                        <template #title>{{ item.title }}</template>
                    </el-menu-item>
                </el-sub-menu>
            </el-menu>
        </el-aside>

        <el-container>
            <el-header class="admin-header">
                <div class="header-left">
                    <el-button text @click="collapsed = !collapsed">
                        <el-icon :size="18">
                            <component :is="collapsed ? Expand : Fold" />
                        </el-icon>
                    </el-button>

                    <nav class="top-links">
                        <router-link
                            v-for="item in menus.top"
                            :key="item.id"
                            :to="'/' + item.view"
                            class="top-link"
                            :class="{ active: route.path === '/' + item.view }"
                        >
                            {{ item.title }}
                        </router-link>
                    </nav>

                    <el-breadcrumb separator="/">
                        <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
                        <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
                    </el-breadcrumb>
                </div>

                <div class="header-right">
                    <el-dropdown @command="handleCommand">
                        <span class="user-trigger">
                            <el-avatar :size="30">{{ initial }}</el-avatar>
                            <span class="user-name">{{ displayName }}</span>
                            <el-icon><ArrowDown /></el-icon>
                        </span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                                <el-dropdown-item command="logout" divided>
                                    退出登录
                                </el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </div>
            </el-header>

            <el-main class="admin-main">
                <router-view v-if="ready" />
                <el-skeleton v-else :rows="6" animated />
            </el-main>

            <el-footer class="admin-footer">{{ footerText }}</el-footer>
        </el-container>
    </el-container>
</template>
