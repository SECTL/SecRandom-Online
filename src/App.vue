<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { useSettingsStore } from './stores/settings';
import Sidebar from './components/layout/Sidebar.vue';
import { NConfigProvider, NGlobalStyle, NLayout, NLayoutHeader, NLayoutContent, NMessageProvider, NDialogProvider, darkTheme } from 'naive-ui';
import appLogo from './assets/logo.png';
import { storeToRefs } from 'pinia';

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);

const naiveTheme = computed(() => theme.value === 'dark' ? darkTheme : null);

onMounted(() => {
  // Apply body class if needed, but Naive UI handles it with NGlobalStyle mostly.
  // We might still want to set body background color to match theme.
});
</script>

<template>
  <n-config-provider :theme="naiveTheme" class="h-100 d-flex flex-column" style="height: 100vh;">
    <n-global-style />
    <n-message-provider class="h-100 d-flex flex-column" style="height: 100vh;">
      <n-dialog-provider>
        <n-layout has-sider class="h-100" style="height: 100vh;">
          <Sidebar />
          
          <n-layout class="h-100" style="display: flex; flex-direction: column; flex: 1; height: 100vh;">
            <n-layout-header bordered class="header" style="flex-shrink: 0;">
               <div class="d-flex align-center px-4 h-100">
                   <img :src="appLogo" alt="Logo" class="app-logo" style="height: 24px; margin-right: 8px;" />
                   <span class="text-subtitle-1 font-weight-bold">SecRandom Online</span>
               </div>
            </n-layout-header>
            
            <n-layout-content style="flex: 1; min-height: 0;" content-style="padding: 0; display: flex; flex-direction: column; height: 100%; position: relative;">
                <router-view v-slot="{ Component }">
                  <transition name="fade" mode="out-in">
                     <div class="flex-grow-1 w-100 h-100 d-flex flex-column overflow-hidden position-relative" style="flex: 1; min-height: 0;">
                       <component :is="Component" />
                     </div>
                  </transition>
                </router-view>
            </n-layout-content>
          </n-layout>
        </n-layout>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<style>
/* Global resets */
html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

/* Utilities */
.h-100 {
    height: 100%;
}
.d-flex {
    display: flex;
}
.flex-column {
    flex-direction: column;
}
.align-center {
    align-items: center;
}
.px-4 {
    padding-left: 16px;
    padding-right: 16px;
}
.w-100 {
    width: 100%;
}
.flex-grow-1 {
    flex-grow: 1;
}
.overflow-hidden {
    overflow: hidden;
}

.header {
    height: 64px;
    display: flex;
    align-items: center;
}

.text-subtitle-1 {
    font-size: 1rem;
    line-height: 1.75rem;
}
.font-weight-bold {
    font-weight: 700;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
