import js from '@eslint/js'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import prettier from 'eslint-config-prettier'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default defineConfigWithVueTs(
    {
        name: 'app/ignores',
        ignores: [
            'node_modules/**',
            'dist/**',
            'dist-ssr/**',
            '.wrangler/**',
            '.mf/**',
            'coverage/**',
            'worker-configuration.d.ts',
            'public/**'
        ]
    },
    {
        name: 'app/js-recommended',
        ...js.configs.recommended,
        files: ['**/*.{js,mjs,cjs}']
    },
    pluginVue.configs['flat/recommended'],
    vueTsConfigs.recommended,
    {
        name: 'app/settings',
        files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}'],
        linterOptions: {
            reportUnusedDisableDirectives: 'error'
        },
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
            'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
            'vue/component-api-style': ['error', ['script-setup']],
            'vue/no-unused-refs': 'error',
            '@typescript-eslint/consistent-type-imports': [
                'error',
                {
                    prefer: 'type-imports',
                    fixStyle: 'separate-type-imports'
                }
            ],
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrors: 'none'
                }
            ],
            eqeqeq: ['error', 'always', { null: 'ignore' }],
            'no-console': ['warn', { allow: ['warn', 'error'] }]
        }
    },
    prettier
)
