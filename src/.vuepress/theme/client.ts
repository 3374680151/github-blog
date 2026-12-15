import { defineClientConfig } from 'vuepress/client'
import CodeSample from './components/CodeSample.vue'
import Layout from './layouts/Layout.vue'
import NotFound from './layouts/NotFound.vue'
import 'highlight.js/styles/github-dark.css'
import './styles/base.scss'

export default defineClientConfig({
  enhance({ app }) { app.component('CodeSample', CodeSample) },
  layouts: { Layout, NotFound },
})
