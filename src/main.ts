import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import './style.css'
import App from './App.vue'
import router from './router'
import { useDataStore } from './stores/data'

// Naive UI
import naive from 'naive-ui'

// General Fonts
import 'vfonts/Lato.css'
import 'vfonts/FiraCode.css'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(naive)
app.use(pinia)
app.use(router)

// Initialize migration
const dataStore = useDataStore()
dataStore.checkMigration()

app.mount('#app')
