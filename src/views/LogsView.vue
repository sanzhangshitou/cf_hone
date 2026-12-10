<script setup lang="ts">
import { Delete, Refresh, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import type { LogActionOption, OperationLog } from '@/types'

const loading = ref(false)
const logs = ref<OperationLog[]>([])
const total = ref(0)
const page = ref(1)
const limit = ref(10)
const actions = ref<LogActionOption[]>([])

const filters = reactive({
    keyword: '',
    action: ''
})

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

async function loadLogs() {
    loading.value = true
    try {
        const result = await api.logs({
            page: page.value,
            limit: limit.value,
            keyword: filters.keyword,
            action: filters.action
        })
        logs.value = result.list
        total.value = result.total
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '操作日志加载失败')
    } finally {
        loading.value = false
    }
}

function search() {
    page.value = 1
    loadLogs()
}

function reset() {
    filters.keyword = ''
    filters.action = ''
    page.value = 1
    loadLogs()
}

function handleSizeChange(value: number) {
    limit.value = value
    page.value = 1
    loadLogs()
}

async function clearLogs() {
    try {
        await ElMessageBox.confirm('确定清空所有操作日志吗？此操作不可恢复。', '清空日志', {
            type: 'warning'
        })
    } catch {
        return
    }

    try {
        const result = await api.clearLogs()
        ElMessage.success(`已清空 ${result.deleted} 条日志`)
        page.value = 1
        await loadLogs()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '清空失败')
    }
}

onMounted(async () => {
    try {
        actions.value = await api.logActions()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '日志类型加载失败')
    }
    await loadLogs()
})
</script>

<template>
    <div class="page">
        <div class="page-header">
            <div>
                <h2 class="page-title">操作日志</h2>
                <p class="page-desc">记录用户、角色与系统配置的变更</p>
            </div>
        </div>

        <el-card class="panel" shadow="never">
            <el-form :inline="true" :model="filters" class="filter-form" @submit.prevent>
                <el-form-item label="关键词">
                    <el-input
                        v-model="filters.keyword"
                        placeholder="操作人 / 对象 / 详情"
                        clearable
                        style="width: 220px"
                        @keyup.enter="search"
                    />
                </el-form-item>
                <el-form-item label="类型">
                    <el-select
                        v-model="filters.action"
                        placeholder="全部类型"
                        clearable
                        style="width: 150px"
                    >
                        <el-option
                            v-for="item in actions"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item>
                    <div class="filter-actions">
                        <el-button type="primary" :icon="Search" @click="search">查询</el-button>
                        <el-button @click="reset">重置</el-button>
                    </div>
                </el-form-item>
            </el-form>

            <div class="table-toolbar">
                <div class="table-toolbar-left">
                    <el-button :icon="Refresh" @click="loadLogs">刷新</el-button>
                    <el-button type="danger" :icon="Delete" @click="clearLogs">清空日志</el-button>
                </div>
                <div class="table-toolbar-right">
                    <span class="page-desc">共 {{ total }} 条日志</span>
                </div>
            </div>

            <el-table v-loading="loading" :data="logs" row-key="id">
                <el-table-column prop="createTime" label="时间" width="175" />
                <el-table-column label="类型" width="110">
                    <template #default="{ row }">
                        <el-tag size="small" :type="tagType(row.action)">
                            {{ row.actionText }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="operator" label="操作人" width="120" />
                <el-table-column prop="target" label="对象" width="160" show-overflow-tooltip />
                <el-table-column prop="detail" label="详情" min-width="240" show-overflow-tooltip />
                <el-table-column prop="ip" label="IP" width="130" />
            </el-table>

            <div class="table-pagination">
                <el-pagination
                    v-model:current-page="page"
                    v-model:page-size="limit"
                    :page-sizes="[10, 20, 50]"
                    :total="total"
                    layout="total, sizes, prev, pager, next, jumper"
                    @current-change="loadLogs"
                    @size-change="handleSizeChange"
                />
            </div>
        </el-card>
    </div>
</template>
