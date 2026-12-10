<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { footerText, siteName } from '@/stores/app'
import type { SiteSettings } from '@/types'

const loading = ref(false)
const saving = ref(false)
const defaults = ref<SiteSettings | null>(null)

const form = reactive<SiteSettings>({
    siteName: '',
    defaultPageSize: 10,
    enableRegister: true,
    maintenanceMode: false,
    noticeEmail: '',
    footerText: ''
})

function fillForm(settings: SiteSettings) {
    Object.assign(form, settings)
}

async function loadSettings() {
    loading.value = true
    try {
        const data = await api.settings()
        defaults.value = data.defaults
        fillForm(data.settings)
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '系统设置加载失败')
    } finally {
        loading.value = false
    }
}

async function save() {
    saving.value = true
    try {
        const result = await api.updateSettings({ ...form })
        siteName.value = result.siteName
        footerText.value = result.footerText
        ElMessage.success('设置已保存')
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
        saving.value = false
    }
}

function restoreDefaults() {
    if (!defaults.value) return
    fillForm(defaults.value)
    ElMessage.info('已恢复默认值，点击保存后生效')
}

onMounted(loadSettings)
</script>

<template>
    <div class="page" v-loading="loading">
        <div class="page-header">
            <div>
                <h2 class="page-title">系统设置</h2>
                <p class="page-desc">保存后立即应用到页面标题、侧边栏与页脚</p>
            </div>
        </div>

        <el-card class="panel" shadow="never">
            <el-form :model="form" label-width="100px" style="max-width: 760px">
                <el-form-item label="站点名称">
                    <el-input v-model="form.siteName" maxlength="30" show-word-limit />
                </el-form-item>

                <el-row :gutter="16">
                    <el-col :xs="24" :sm="12">
                        <el-form-item label="默认分页">
                            <el-select v-model="form.defaultPageSize" style="width: 100%">
                                <el-option label="10 条 / 页" :value="10" />
                                <el-option label="20 条 / 页" :value="20" />
                                <el-option label="50 条 / 页" :value="50" />
                                <el-option label="100 条 / 页" :value="100" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :xs="24" :sm="12">
                        <el-form-item label="通知邮箱">
                            <el-input v-model="form.noticeEmail" placeholder="用于接收系统通知" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-form-item label="页脚文案">
                    <el-input v-model="form.footerText" maxlength="60" show-word-limit />
                </el-form-item>

                <el-form-item label="开放注册">
                    <el-switch
                        v-model="form.enableRegister"
                        active-text="开启"
                        inactive-text="关闭"
                    />
                </el-form-item>

                <el-form-item label="维护模式">
                    <el-switch
                        v-model="form.maintenanceMode"
                        active-text="开启"
                        inactive-text="关闭"
                    />
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" :loading="saving" @click="save">保存设置</el-button>
                    <el-button @click="restoreDefaults">恢复默认</el-button>
                </el-form-item>
            </el-form>
        </el-card>
    </div>
</template>
