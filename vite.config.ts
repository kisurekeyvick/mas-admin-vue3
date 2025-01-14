import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import legacy from '@vitejs/plugin-legacy';
import CompressionPlugin from 'vite-plugin-compression'

const timestamp = new Date().getTime()

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname);
  console.log('env', env, 'mode', mode)
  return {
    // 设置 base 为 /mas/，用于项目在 /mas/ 路径下部署
    base: '/mas/', 
    plugins: [
      vue(), 
      vueJsx(),
      legacy({
        targets: ['ie >= 11', 'chrome >= 100']
      }),
      /** gzip压缩 生产环境生成 .gz 文件 */
      CompressionPlugin({
        verbose: true,
        disable: false,
        threshold: 10240,
        algorithm: 'gzip',
        ext: '.gz',
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      host: '0.0.0.0',
      port: 3100,
      open: true,
      https: false,
      proxy: {
        '/wikiapi': {
          target: env.VITE_PROXY_URL,
          changeOrigin: true,
          pathRewrite: {
            '^/wikiapi': '/wikiapi'
          },
        },
        '/masapi': {
          target: env.VITE_MAS_PROXY_URL,
          changeOrigin: true,
          pathRewrite: {
            '^/masapi': '/masapi'
          },
        }
      }
    },
    css:{
      preprocessorOptions:{
        less: {
          javascriptEnabled: true,
          modifyVars: {
            // 可以在项目中使用antdv定义的less变量
            hack: `true; @import 'ant-design-vue/es/style/themes/default.less'`, // dark.less
            'primary-color': '#feaf59',
          }
        },
        scss:{
          additionalData: '@import "@/assets/style/index.scss";'
        }
      }
    },
    optimizeDeps: {
      include: ['ant-design-vue', 'lodash-es', '@ant-design/icons-vue'],
    },
    // 生产环境打包配置
    build: {
      target: ['es2015'],
      minify: 'terser',
      terserOptions: {
        compress: {
          // 去除 console debugger
          drop_console: true,
          drop_debugger: true,
        },
      },
      rollupOptions: {
        output: {
          // 入口文件名
          entryFileNames: `assets/[name].${timestamp}.js`,
          // 块文件名
          chunkFileNames: `assets/[name]-[hash].${timestamp}.js`,
          // 资源文件名 css 图片等等
          assetFileNames: `assets/[name]-[hash].${timestamp}.[ext]`,
        },
        input: {
          main: 'index.html',
          // tinymce: 'node_modules/tinymce/tinymce.min.js',
          // add other TinyMCE resources as needed
        }
      }
    },
  }
})
