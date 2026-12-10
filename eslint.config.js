import js from '@eslint/js'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import prettier from 'eslint-config-prettier'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default defineConfigWithVueTs(
    {
        ignores: [
            'node_modules/**',
            'dist/**',
            '.wrangler/**',
            'worker-configuration.d.ts',
            'public/**'
        ]
    },
    {
        ...js.configs.recommended,
        files: ['**/*.{js,mjs,cjs}']
    },
    pluginVue.configs['flat/essential'],
    vueTsConfigs.recommended,
    {
        files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                ...globals.node,
                ...globals.browser
            }
        },
        rules: {
            'vue/multi-word-component-names': 'off',
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrors: 'none'
                }
            ]
        }
    },
    prettier
)
