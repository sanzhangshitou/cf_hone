<script setup lang="ts">
import { Calendar, Clock, Iphone, Message, User } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { computed, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { profile, setProfile } from '@/stores/app'
import type { Profile } from '@/types'

const loading = ref(false)
const savingProfile = ref(false)
const savingPassword = ref(false)
const profileFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

const profileForm = reactive({
    name: '',
    email: '',
    phone: '',
    bio: ''
})

const passwordForm = reactive({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
})

const displayName = computed(() => profile.value?.name || profile.value?.username || '未命名用户')
const initial = computed(() => displayName.value.slice(0, 1))

const profileRules: FormRules = {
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
    bio: [{ max: 120, message: '个人简介不能超过 120 个字符', trigger: 'blur' }]
}

const passwordRules: FormRules = {
    oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
    newPassword: [
        { required: true, message: '请输入新密码', trigger: 'blur' },
        { min: 6, max: 32, message: '新密码长度为 6 - 32 个字符', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请再次输入新密码', trigger: 'blur' },
        {
            validator: (_rule, value, callback) => {
                if (value !== passwordForm.newPassword) {
                    callback(new Error('两次输入的新密码不一致'))
                    return
                }
                callback()
            },
            trigger: 'blur'
        }
    ]
}

function fillProfile(data: Profile) {
    profileForm.name = data.name
    profileForm.email = data.email
    profileForm.phone = data.phone
    profileForm.bio = data.bio || ''
}

async function loadProfile() {
    loading.value = true
    try {
        const data = await api.profile()
        setProfile(data)
        fillProfile(data)
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '个人资料加载失败')
    } finally {
        loading.value = false
    }
}

async function saveProfile() {
    if (!profileFormRef.value) return
    const valid = await profileFormRef.value.validate().catch(() => false)
    if (!valid) return

    savingProfile.value = true
    try {
        const data = await api.updateProfile({
            name: profileForm.name.trim(),
            email: profileForm.email.trim(),
            phone: profileForm.phone.trim(),
            bio: profileForm.bio.trim()
        })
        setProfile(data)
        fillProfile(data)
        ElMessage.success('个人资料已更新')
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
        savingProfile.value = false
    }
}

async function savePassword() {
    if (!passwordFormRef.value) return
    const valid = await passwordFormRef.value.validate().catch(() => false)
    if (!valid) return

    savingPassword.value = true
    try {
        await api.changePassword(passwordForm.oldPassword, passwordForm.newPassword)
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
        passwordFormRef.value.clearValidate()
        ElMessage.success('密码修改成功，请使用新密码登录')
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '密码修改失败')
    } finally {
        savingPassword.value = false
    }
}

onMounted(loadProfile)
</script>

<template>
    <div v-loading="loading" class="page">
        <div class="page-header">
            <div>
                <h2 class="page-title">个人中心</h2>
                <p class="page-desc">维护个人资料与账号密码</p>
            </div>
        </div>

        <el-row :gutter="16">
            <el-col :xs="24" :md="8">
                <el-card class="panel" shadow="never">
                    <div class="profile-card">
                        <div class="profile-avatar">{{ initial }}</div>
                        <div class="profile-name">{{ displayName }}</div>
                        <div class="profile-role">
                            {{ profile?.role }} · {{ profile?.department }}
                        </div>
                        <div class="profile-bio">
                            {{ profile?.bio || '这个人很懒，什么都没留下。' }}
                        </div>

                        <div class="profile-meta">
                            <div class="profile-meta-item">
                                <el-icon><User /></el-icon>
                                <span>账号：{{ profile?.username }}</span>
                            </div>
                            <div class="profile-meta-item">
                                <el-icon><Message /></el-icon>
                                <span>邮箱：{{ profile?.email }}</span>
                            </div>
                            <div class="profile-meta-item">
                                <el-icon><Iphone /></el-icon>
                                <span>手机：{{ profile?.phone }}</span>
                            </div>
                            <div class="profile-meta-item">
                                <el-icon><Calendar /></el-icon>
                                <span>加入时间：{{ profile?.joinTime }}</span>
                            </div>
                            <div class="profile-meta-item">
                                <el-icon><Clock /></el-icon>
                                <span>最近登录：{{ profile?.lastLogin }}</span>
                            </div>
                        </div>
                    </div>
                </el-card>
            </el-col>

            <el-col :xs="24" :md="16">
                <el-card class="panel" shadow="never">
                    <template #header>
                        <span class="panel-title">基本资料</span>
                    </template>

                    <el-form
                        ref="profileFormRef"
                        :model="profileForm"
                        :rules="profileRules"
                        label-width="90px"
                    >
                        <el-row :gutter="16">
                            <el-col :xs="24" :sm="12">
                                <el-form-item label="姓名" prop="name">
                                    <el-input v-model="profileForm.name" />
                                </el-form-item>
                            </el-col>
                            <el-col :xs="24" :sm="12">
                                <el-form-item label="手机号" prop="phone">
                                    <el-input v-model="profileForm.phone" />
                                </el-form-item>
                            </el-col>
                        </el-row>

                        <el-form-item label="邮箱" prop="email">
                            <el-input v-model="profileForm.email" />
                        </el-form-item>

                        <el-form-item label="个人简介" prop="bio">
                            <el-input
                                v-model="profileForm.bio"
                                type="textarea"
                                :rows="3"
                                maxlength="120"
                                show-word-limit
                            />
                        </el-form-item>

                        <el-form-item>
                            <el-button type="primary" :loading="savingProfile" @click="saveProfile">
                                保存资料
                            </el-button>
                        </el-form-item>
                    </el-form>
                </el-card>

                <el-card class="panel" shadow="never">
                    <template #header>
                        <span class="panel-title">修改密码</span>
                    </template>

                    <el-form
                        ref="passwordFormRef"
                        :model="passwordForm"
                        :rules="passwordRules"
                        label-width="90px"
                    >
                        <el-form-item label="原密码" prop="oldPassword">
                            <el-input
                                v-model="passwordForm.oldPassword"
                                type="password"
                                show-password
                                autocomplete="current-password"
                            />
                        </el-form-item>

                        <el-row :gutter="16">
                            <el-col :xs="24" :sm="12">
                                <el-form-item label="新密码" prop="newPassword">
                                    <el-input
                                        v-model="passwordForm.newPassword"
                                        type="password"
                                        show-password
                                        autocomplete="new-password"
                                    />
                                </el-form-item>
                            </el-col>
                            <el-col :xs="24" :sm="12">
                                <el-form-item label="确认密码" prop="confirmPassword">
                                    <el-input
                                        v-model="passwordForm.confirmPassword"
                                        type="password"
                                        show-password
                                        autocomplete="new-password"
                                    />
                                </el-form-item>
                            </el-col>
                        </el-row>

                        <el-form-item>
                            <el-button
                                type="primary"
                                :loading="savingPassword"
                                @click="savePassword"
                            >
                                修改密码
                            </el-button>
                        </el-form-item>
                    </el-form>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>
