import { fileURLToPath, URL } from 'node:url'

import { cloudflare } from '@cloudflare/vite-plugin'
import vue from '@vitejs/plugin-vue'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

export default defineConfig({
    plugins: [
        vue(),
        Components({
            resolvers: [ElementPlusResolver({ importStyle: 'css' })],
            dts: false
        }),
        cloudflare()
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    build: {
        rolldownOptions: {
            output: {
                codeSplitting: {
                    groups: [
                        {
                            name: 'vue-vendor',
                            test: /node_modules[\\/](@vue|vue|vue-router)[\\/]/
                        },
                        {
                            name: 'element-plus-vendor',
                            test: /node_modules[\\/](element-plus|@element-plus)[\\/]/
                        },
                        {
                            name: 'vendor',
                            test: /node_modules[\\/]/,
                            minSize: 20000
                        }
                    ]
                }
            }
        }
    }
})
