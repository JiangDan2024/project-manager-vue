import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import './assets/styles/index.scss'
import './permission'
import plugin from './plugin'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

//svg图标
import 'virtual:svg-icons-register'
import SvgIcon from './component/SvgIcon/index.vue'

import RightToolbar from './component/RightToolbar/index.vue'

const app = createApp(App)
//全局方法
import { addDateRange, resetForm, getFileNameFromContentDisposition } from './utils/common'
app.config.globalProperties.addDateRange = addDateRange
app.config.globalProperties.resetForm = resetForm
app.config.globalProperties.getFileNameFromContentDisposition = getFileNameFromContentDisposition

app.use(createPinia())
app.use(router)
app.use(plugin)
app.use(ElementPlus, { locale: zhCn })
app.component('svg-icon', SvgIcon)
app.component('right-toolbar', RightToolbar)
app.mount('#app')
