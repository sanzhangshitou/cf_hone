<script setup lang="ts">
import { CircleCheck, CircleClose, Plus, Star, User } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import type { DashboardData } from '@/types'

const router = useRouter()
const loading = ref(true)
const data = ref<DashboardData | null>(null)

const maxTrend = computed(() => {
    const counts = data.value?.trend.map((item) => item.count) ?? [0]
    return Math.max(1, ...counts)
})

const maxDept = computed(() => {
    const counts = data.value?.stats.departments.map((item) => item.count) ?? [1]
    return Math.max(1, ...counts)
})

function trendHeight(count: number) {
    return `${Math.max(4, Math.round((count / maxTrend.value) * 100))}%`
}

function deptPercent(count: number) {
    return Math.round((count / maxDept.value) * 100)
}

function tagType(action: string) {
    const map: Record<string, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
        create: 'primary',
        update: 'primary',
        status: 'warning',
        delete: 'danger',
        role: 'success',
        settings: 'success',
        profile: 'info',
        password: 'warning',
        login: 'success',
        logout: 'info',
        system: 'info'
    }
    return map[action] || 'info'
}

function goUsers(options?: { status?: string; create?: boolean }) {
    router.push({
        path: '/users',
        query: {
            ...(options?.status ? { status: options.status } : {}),
            ...(options?.create ? { action: 'create' } : {})
        }
    })
}

onMounted(async () => {
    loading.value = true
    try {
        data.value = await api.dashboard()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '工作台数据加载失败')
    } finally {
        loading.value = false
    }
})
</script>

<template>
    <div v-loading="loading" class="page">
        <div class="page-header">
            <div>
                <h2 class="page-title">工作台</h2>
                <p class="page-desc">用户、角色与系统运行状态总览</p>
            </div>
        </div>

        <template v-if="data">
            <el-row :gutter="16" class="stat-grid">
                <el-col :xs="12" :sm="12" :md="6">
                    <div class="stat-card clickable" @click="goUsers()">
                        <div class="stat-icon blue">
                            <el-icon><User /></el-icon>
                        </div>
                        <div>
                            <div class="stat-value">{{ data.stats.total }}</div>
                            <div class="stat-label">用户总数</div>
                            <div class="stat-hint">今日新增 {{ data.stats.todayNew }} 人</div>
                        </div>
                    </div>
                </el-col>
                <el-col :xs="12" :sm="12" :md="6">
                    <div class="stat-card clickable" @click="goUsers({ status: '1' })">
                        <div class="stat-icon green">
                            <el-icon><CircleCheck /></el-icon>
                        </div>
                        <div>
                            <div class="stat-value">{{ data.stats.enabled }}</div>
                            <div class="stat-label">启用账号</div>
                            <div class="stat-hint">点击查看启用用户</div>
                        </div>
                    </div>
                </el-col>
                <el-col :xs="12" :sm="12" :md="6">
                    <div class="stat-card clickable" @click="goUsers({ status: '0' })">
                        <div class="stat-icon red">
                            <el-icon><CircleClose /></el-icon>
                        </div>
                        <div>
                            <div class="stat-value">{{ data.stats.disabled }}</div>
                            <div class="stat-label">禁用账号</div>
                            <div class="stat-hint">点击查看禁用用户</div>
                        </div>
                    </div>
                </el-col>
                <el-col :xs="12" :sm="12" :md="6">
                    <div class="stat-card">
                        <div class="stat-icon orange">
                            <el-icon><Star /></el-icon>
                        </div>
                        <div>
                            <div class="stat-value">{{ data.stats.avgScore }}</div>
                            <div class="stat-label">平均评分</div>
                            <div class="stat-hint">
                                共 {{ data.stats.departments.length }} 个部门
                            </div>
                        </div>
                    </div>
                </el-col>
            </el-row>

            <el-row :gutter="16">
                <el-col :xs="24" :md="16">
                    <el-card class="panel" shadow="never">
                        <template #header>
                            <div class="panel-header">
                                <span class="panel-title">近 7 天新增用户</span>
                            </div>
                        </template>
                        <div class="trend-chart">
                            <div v-for="item in data.trend" :key="item.date" class="trend-item">
                                <span class="trend-count">{{ item.count }}</span>
                                <div class="trend-bar">
                                    <i :style="{ height: trendHeight(item.count) }"></i>
                                </div>
                                <span class="trend-date">{{ item.date }}</span>
                            </div>
                        </div>
                    </el-card>

                    <el-card class="panel" shadow="never">
                        <template #header>
                            <div class="panel-header">
                                <span class="panel-title">最近动态</span>
                                <el-button text type="primary" @click="router.push('/logs')">
                                    查看全部
                                </el-button>
                            </div>
                        </template>
                        <el-timeline>
                            <el-timeline-item
                                v-for="log in data.recentLogs"
                                :key="log.id"
                                :timestamp="log.createTime"
                                placement="top"
                            >
                                <div class="activity-line">
                                    <el-tag size="small" :type="tagType(log.action)">
                                        {{ log.actionText }}
                                    </el-tag>
                                    <span>{{ log.detail }}</span>
                                </div>
                                <div class="activity-meta">
                                    {{ log.operator }} · 对象：{{ log.target }}
                                </div>
                            </el-timeline-item>
                        </el-timeline>
                    </el-card>
                </el-col>

                <el-col :xs="24" :md="8">
                    <el-card class="panel" shadow="never">
                        <template #header>
                            <div class="panel-header">
                                <span class="panel-title">快捷操作</span>
                            </div>
                        </template>
                        <div class="quick-actions">
                            <el-button
                                type="primary"
                                :icon="Plus"
                                @click="goUsers({ create: true })"
                            >
                                新增用户
                            </el-button>
                            <el-button @click="router.push('/logs')">查看操作日志</el-button>
                            <el-button @click="router.push('/profile')">个人中心</el-button>
                        </div>
                    </el-card>

                    <el-card class="panel" shadow="never">
                        <template #header>
                            <div class="panel-header">
                                <span class="panel-title">部门人数分布</span>
                            </div>
                        </template>
                        <div
                            v-for="item in data.stats.departments"
                            :key="item.name"
                            class="dept-row"
                        >
                            <span class="dept-name">{{ item.name }}</span>
                            <el-progress
                                class="dept-progress"
                                :percentage="deptPercent(item.count)"
                                :show-text="false"
                                :stroke-width="8"
                            />
                            <span class="dept-count">{{ item.count }}</span>
                        </div>
                    </el-card>
                </el-col>
            </el-row>
        </template>

        <el-skeleton v-else :rows="8" animated />
    </div>
</template>
