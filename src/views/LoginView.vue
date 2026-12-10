<script setup lang="ts">
import { Lock, User } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { setLoggedIn, setProfile, siteName } from '@/stores/app'

const router = useRouter()
const route = useRoute()

const formRef = ref<FormInstance>()
const loading = ref(false)
const form = reactive({
    username: 'admin',
    password: 'admin123'
})

const rules: FormRules = {
    username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function submit() {
    if (!formRef.value) return

    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    loading.value = true
    try {
        const user = await api.login(form.username, form.password)
        setProfile(user)
        setLoggedIn(true)
        ElMessage.success(`欢迎回来，${user.name}`)

        const redirect =
            typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
        router.replace(redirect)
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '登录失败')
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="login-page">
        <el-card class="login-card">
            <div class="login-brand">
                <span class="login-brand-mark">H</span>
                <div>
                    <div class="login-title">{{ siteName }}</div>
                    <div class="login-sub">Hono + Vue 3 全栈管理后台</div>
                </div>
            </div>

            <el-form
                ref="formRef"
                :model="form"
                :rules="rules"
                label-position="top"
                @submit.prevent="submit"
            >
                <el-form-item label="账号" prop="username">
                    <el-input v-model="form.username" :prefix-icon="User" autocomplete="username" />
                </el-form-item>

                <el-form-item label="密码" prop="password">
                    <el-input
                        v-model="form.password"
                        type="password"
                        show-password
                        :prefix-icon="Lock"
                        autocomplete="current-password"
                        @keyup.enter="submit"
                    />
                </el-form-item>

                <el-button
                    type="primary"
                    size="large"
                    class="login-button"
                    :loading="loading"
                    native-type="submit"
                >
                    登录
                </el-button>
            </el-form>

            <div class="login-hint">演示账号：admin / admin123</div>
        </el-card>
    </div>
</template>

<style scoped>
.login-button {
    width: 100%;
}
</style>
