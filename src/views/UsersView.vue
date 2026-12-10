<script setup lang="ts">
import { Delete, Edit, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import type { User, UserInput, UserOptions } from '@/types'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const users = ref<User[]>([])
const total = ref(0)
const page = ref(1)
const limit = ref(10)
const selection = ref<User[]>([])
const options = ref<UserOptions>({
    departments: [],
    roles: [],
    statuses: []
})

const filters = reactive({
    keyword: '',
    department: '',
    status: ''
})

const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const form = reactive<UserInput>({
    name: '',
    email: '',
    phone: '',
    department: '',
    role: '',
    status: 1,
    score: 60
})

const dialogTitle = computed(() => (editingId.value ? '编辑用户' : '新增用户'))

const rules: FormRules = {
    name: [
        { required: true, message: '请输入姓名', trigger: 'blur' },
        { max: 20, message: '姓名不能超过 20 个字符', trigger: 'blur' }
    ],
    email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
    ],
    phone: [
        { required: true, message: '请输入手机号', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
    ],
    department: [{ required: true, message: '请选择部门', trigger: 'change' }],
    role: [{ required: true, message: '请选择角色', trigger: 'change' }],
    score: [{ required: true, message: '请输入评分', trigger: 'blur' }]
}

const avatarColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4']

function avatarColor(id: number) {
    return avatarColors[id % avatarColors.length]
}

function scoreType(score: number): 'success' | 'warning' | 'danger' {
    if (score >= 85) return 'success'
    if (score >= 65) return 'warning'
    return 'danger'
}

function search() {
    page.value = 1
    loadUsers()
}

async function loadOptions() {
    options.value = await api.userOptions()
}

async function loadUsers() {
    loading.value = true
    try {
        const result = await api.users({
            page: page.value,
            limit: limit.value,
            keyword: filters.keyword,
            department: filters.department,
            status: filters.status
        })
        users.value = result.list
        total.value = result.total
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '用户列表加载失败')
    } finally {
        loading.value = false
    }
}

function resetFilters() {
    filters.keyword = ''
    filters.department = ''
    filters.status = ''
    page.value = 1
    loadUsers()
}

function handleSizeChange(value: number) {
    limit.value = value
    page.value = 1
    loadUsers()
}

function handleSelectionChange(rows: User[]) {
    selection.value = rows
}

function resetForm() {
    form.name = ''
    form.email = ''
    form.phone = ''
    form.department = options.value.departments[0] || ''
    form.role = options.value.roles[0] || ''
    form.status = 1
    form.score = 60
    formRef.value?.clearValidate()
}

function openCreate() {
    editingId.value = null
    resetForm()
    dialogVisible.value = true
}

function openEdit(row: User | Record<string, unknown>) {
    const user = row as User
    editingId.value = user.id
    form.name = user.name
    form.email = user.email
    form.phone = user.phone
    form.department = user.department
    form.role = user.role
    form.status = user.status
    form.score = user.score
    dialogVisible.value = true
}

async function submit() {
    if (!formRef.value) return
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    submitting.value = true
    try {
        if (editingId.value) {
            await api.updateUser(editingId.value, { ...form })
            ElMessage.success('用户已更新')
        } else {
            await api.createUser({ ...form })
            ElMessage.success('用户已创建')
        }
        dialogVisible.value = false
        await loadUsers()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
        submitting.value = false
    }
}

async function toggleStatus(row: User | Record<string, unknown>) {
    const user = row as User
    const next = user.status === 1 ? 0 : 1
    const action = next === 1 ? '启用' : '禁用'
    try {
        await ElMessageBox.confirm(`确定${action}用户「${user.name}」吗？`, '状态变更', {
            type: 'warning'
        })
    } catch {
        return
    }

    try {
        await api.updateUserStatus(user.id, next)
        ElMessage.success(`已${action}`)
        await loadUsers()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '操作失败')
    }
}

async function removeUser(row: User | Record<string, unknown>) {
    const user = row as User
    try {
        await ElMessageBox.confirm(`确定删除用户「${user.name}」吗？删除后不可恢复。`, '删除确认', {
            type: 'warning'
        })
    } catch {
        return
    }

    try {
        await api.deleteUser(user.id)
        ElMessage.success('删除成功')
        await loadUsers()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
}

async function batchRemove() {
    if (!selection.value.length) {
        ElMessage.warning('请先勾选要删除的用户')
        return
    }

    try {
        await ElMessageBox.confirm(
            `确定删除选中的 ${selection.value.length} 位用户吗？删除后不可恢复。`,
            '批量删除',
            { type: 'warning' }
        )
    } catch {
        return
    }

    try {
        const result = await api.batchDeleteUsers(selection.value.map((item) => item.id))
        ElMessage.success(`已删除 ${result.deleted} 位用户`)
        await loadUsers()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '批量删除失败')
    }
}

onMounted(async () => {
    try {
        await loadOptions()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '选项加载失败')
    }

    const queryStatus = route.query.status
    if (typeof queryStatus === 'string') {
        filters.status = queryStatus
    }

    await loadUsers()

    if (route.query.action === 'create') {
        openCreate()
    }

    if (route.query.status || route.query.action) {
        router.replace({ path: '/users' })
    }
})
</script>

<template>
    <div class="page">
        <div class="page-header">
            <div>
                <h2 class="page-title">用户管理</h2>
                <p class="page-desc">服务端分页、搜索、筛选与用户状态管理</p>
            </div>
        </div>

        <el-card class="panel" shadow="never">
            <el-form :inline="true" :model="filters" class="filter-form" @submit.prevent>
                <el-form-item label="关键词">
                    <el-input
                        v-model="filters.keyword"
                        placeholder="姓名 / 邮箱 / 手机号"
                        clearable
                        style="width: 220px"
                        @keyup.enter="search"
                    />
                </el-form-item>
                <el-form-item label="部门">
                    <el-select
                        v-model="filters.department"
                        placeholder="全部部门"
                        clearable
                        style="width: 150px"
                    >
                        <el-option
                            v-for="item in options.departments"
                            :key="item"
                            :label="item"
                            :value="item"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item label="状态">
                    <el-select
                        v-model="filters.status"
                        placeholder="全部状态"
                        clearable
                        style="width: 130px"
                    >
                        <el-option
                            v-for="item in options.statuses"
                            :key="item.value"
                            :label="item.label"
                            :value="String(item.value)"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item>
                    <div class="filter-actions">
                        <el-button type="primary" :icon="Search" @click="search">查询</el-button>
                        <el-button @click="resetFilters">重置</el-button>
                    </div>
                </el-form-item>
            </el-form>

            <div class="table-toolbar">
                <div class="table-toolbar-left">
                    <el-button type="primary" :icon="Plus" @click="openCreate">新增用户</el-button>
                    <el-button
                        type="danger"
                        :icon="Delete"
                        :disabled="!selection.length"
                        @click="batchRemove"
                    >
                        批量删除
                    </el-button>
                    <el-button :icon="Refresh" @click="loadUsers">刷新</el-button>
                </div>
                <div class="table-toolbar-right">
                    <span class="page-desc">共 {{ total }} 位用户</span>
                </div>
            </div>

            <el-table
                v-loading="loading"
                :data="users"
                row-key="id"
                @selection-change="handleSelectionChange"
            >
                <el-table-column type="selection" width="46" />
                <el-table-column prop="id" label="ID" width="70" />
                <el-table-column label="用户" width="160">
                    <template #default="{ row }">
                        <span class="user-cell">
                            <el-avatar :size="28" :style="{ background: avatarColor(row.id) }">
                                {{ row.name.slice(0, 1) }}
                            </el-avatar>
                            <span class="user-name">{{ row.name }}</span>
                        </span>
                    </template>
                </el-table-column>
                <el-table-column prop="email" label="邮箱" min-width="200" show-overflow-tooltip />
                <el-table-column prop="phone" label="手机号" width="130" />
                <el-table-column label="部门" width="100">
                    <template #default="{ row }">
                        <el-tag effect="plain">{{ row.department }}</el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="角色" width="110">
                    <template #default="{ row }">
                        <el-tag type="info" effect="plain">{{ row.role }}</el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="评分" width="95">
                    <template #default="{ row }">
                        <el-tag :type="scoreType(row.score)" class="score-tag">
                            {{ row.score }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="状态" width="90">
                    <template #default="{ row }">
                        <el-tag :type="row.status === 1 ? 'success' : 'info'">
                            {{ row.status === 1 ? '启用' : '禁用' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="createTime" label="创建时间" width="175" />
                <el-table-column label="操作" width="200" fixed="right">
                    <template #default="{ row }">
                        <el-button link type="primary" :icon="Edit" @click="openEdit(row)">
                            编辑
                        </el-button>
                        <el-button link type="warning" @click="toggleStatus(row)">
                            {{ row.status === 1 ? '禁用' : '启用' }}
                        </el-button>
                        <el-button link type="danger" :icon="Delete" @click="removeUser(row)">
                            删除
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="table-pagination">
                <el-pagination
                    v-model:current-page="page"
                    v-model:page-size="limit"
                    :page-sizes="[10, 20, 50, 100]"
                    :total="total"
                    layout="total, sizes, prev, pager, next, jumper"
                    @current-change="loadUsers"
                    @size-change="handleSizeChange"
                />
            </div>
        </el-card>

        <el-dialog
            v-model="dialogVisible"
            :title="dialogTitle"
            width="600px"
            :close-on-click-modal="false"
        >
            <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
                <el-row :gutter="16">
                    <el-col :span="12">
                        <el-form-item label="姓名" prop="name">
                            <el-input v-model="form.name" placeholder="请输入姓名" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="手机号" prop="phone">
                            <el-input v-model="form.phone" placeholder="请输入 11 位手机号" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-form-item label="邮箱" prop="email">
                    <el-input v-model="form.email" placeholder="请输入邮箱" />
                </el-form-item>

                <el-row :gutter="16">
                    <el-col :span="12">
                        <el-form-item label="部门" prop="department">
                            <el-select
                                v-model="form.department"
                                placeholder="请选择部门"
                                style="width: 100%"
                            >
                                <el-option
                                    v-for="item in options.departments"
                                    :key="item"
                                    :label="item"
                                    :value="item"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="角色" prop="role">
                            <el-select
                                v-model="form.role"
                                placeholder="请选择角色"
                                style="width: 100%"
                            >
                                <el-option
                                    v-for="item in options.roles"
                                    :key="item"
                                    :label="item"
                                    :value="item"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-row :gutter="16">
                    <el-col :span="12">
                        <el-form-item label="状态" prop="status">
                            <el-select v-model="form.status" style="width: 100%">
                                <el-option label="启用" :value="1" />
                                <el-option label="禁用" :value="0" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="评分" prop="score">
                            <el-input-number
                                v-model="form.score"
                                :min="0"
                                :max="100"
                                style="width: 100%"
                            />
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>

            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" :loading="submitting" @click="submit">保存</el-button>
            </template>
        </el-dialog>
    </div>
</template>
