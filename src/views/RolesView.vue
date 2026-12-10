<script setup lang="ts">
import { Key } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import { api } from '@/api'
import type { Role, RoleData } from '@/types'

const loading = ref(false)
const saving = ref(false)
const data = ref<RoleData | null>(null)
const dialogVisible = ref(false)
const editingRole = ref<Role | null>(null)
const selectedPermissions = ref<string[]>([])

const permissionLabels = computed(() => {
    const labels: Record<string, string> = {}
    data.value?.permissionGroups.forEach((group) => {
        group.items.forEach((item) => {
            labels[item.key] = item.label
        })
    })
    return labels
})

async function loadRoles() {
    loading.value = true
    try {
        data.value = await api.roles()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '角色数据加载失败')
    } finally {
        loading.value = false
    }
}

function openDialog(role: Role) {
    editingRole.value = role
    selectedPermissions.value = [...role.permissions]
    dialogVisible.value = true
}

async function save() {
    if (!editingRole.value) return

    saving.value = true
    try {
        await api.updateRolePermissions(editingRole.value.id, selectedPermissions.value)
        ElMessage.success('角色权限已保存')
        dialogVisible.value = false
        await loadRoles()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
        saving.value = false
    }
}

onMounted(loadRoles)
</script>

<template>
    <div v-loading="loading" class="page">
        <div class="page-header">
            <div>
                <h2 class="page-title">角色权限</h2>
                <p class="page-desc">配置各角色可执行的操作，保存后写入操作日志</p>
            </div>
        </div>

        <el-card class="panel" shadow="never">
            <template v-if="data">
                <div class="role-grid">
                    <div v-for="role in data.roles" :key="role.id" class="role-card">
                        <div class="role-head">
                            <span class="role-icon">
                                <el-icon><Key /></el-icon>
                            </span>
                            <div class="role-info">
                                <div class="role-name">{{ role.name }}</div>
                                <div class="role-desc">{{ role.description }}</div>
                            </div>
                            <el-tag effect="plain">{{ role.userCount }} 人</el-tag>
                        </div>

                        <div class="role-perms">
                            <span v-for="key in role.permissions" :key="key" class="perm-tag">
                                {{ permissionLabels[key] || key }}
                            </span>
                            <span v-if="!role.permissions.length" class="perm-tag empty">
                                暂无权限
                            </span>
                        </div>

                        <div class="role-actions">
                            <el-button size="small" type="primary" @click="openDialog(role)">
                                配置权限
                            </el-button>
                        </div>
                    </div>
                </div>
            </template>
            <el-skeleton v-else :rows="5" animated />
        </el-card>

        <el-dialog
            v-model="dialogVisible"
            :title="`配置权限 · ${editingRole?.name || ''}`"
            width="620px"
        >
            <el-form v-if="data" label-position="top">
                <div
                    v-for="group in data.permissionGroups"
                    :key="group.group"
                    class="permission-group"
                >
                    <div class="permission-group-title">{{ group.group }}</div>
                    <el-checkbox-group v-model="selectedPermissions" class="permission-items">
                        <el-checkbox v-for="item in group.items" :key="item.key" :value="item.key">
                            {{ item.label }}
                        </el-checkbox>
                    </el-checkbox-group>
                </div>
            </el-form>

            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" :loading="saving" @click="save">保存</el-button>
            </template>
        </el-dialog>
    </div>
</template>
