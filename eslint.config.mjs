import js from '@eslint/js'
import prettierRecommended from 'eslint-plugin-prettier/recommended'
import vue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default [
  {
    ignores: ['.nuxt/**', '.output/**', 'node_modules/**', 'www/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs['flat/recommended'],
  prettierRecommended,
  {
    files: ['**/*.{js,mjs,ts,vue}'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        $nuxt: 'readonly',
        defineNuxtConfig: 'readonly',
        defineNuxtPlugin: 'readonly',
        defineNuxtRouteMiddleware: 'readonly',
        definePageMeta: 'readonly',
        navigateTo: 'readonly',
        callOnce: 'readonly',
        useAsyncData: 'readonly',
        useRoute: 'readonly',
        useHead: 'readonly',
        useNuxtApp: 'readonly',
        useRuntimeConfig: 'readonly',
      },
    },
    rules: {
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/multi-word-component-names': 'off',
      'vue/require-toggle-inside-transition': 'off',
      'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      'no-unused-vars':
        process.env.NODE_ENV === 'production' ? 'error' : 'warn',
    },
  },
]
