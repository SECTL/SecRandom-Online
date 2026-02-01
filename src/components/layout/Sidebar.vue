<script setup lang="ts">
import { h, ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useSettingsStore } from '../../stores/settings';
import { storeToRefs } from 'pinia';
import { NIcon, NMenu, NLayoutSider, NButton } from 'naive-ui';
import type { MenuOption } from 'naive-ui';
import {
  AssignmentIndOutlined,
  CardGiftcardOutlined,
  HistoryOutlined,
  SettingsOutlined,
  WbSunnyOutlined,
  DarkModeOutlined
} from '@vicons/material';

const router = useRouter();
const route = useRoute();
const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);
const { toggleTheme } = settingsStore;

const collapsed = ref(true);

function renderIcon(icon: any) {
  return () => h(NIcon, null, { default: () => h(icon) });
}

const menuOptions = computed<MenuOption[]>(() => [
  {
    label: '点名',
    key: 'rollcall',
    icon: renderIcon(AssignmentIndOutlined),
    onClick: () => router.push('/rollcall')
  },
  {
    label: '抽奖',
    key: 'lottery',
    icon: renderIcon(CardGiftcardOutlined),
    onClick: () => router.push('/lottery')
  },
  {
    label: '历史记录',
    key: 'history',
    icon: renderIcon(HistoryOutlined),
    onClick: () => router.push('/history')
  },
  {
    key: 'divider-1',
    type: 'divider'
  },
  {
    label: '设置',
    key: 'settings',
    icon: renderIcon(SettingsOutlined),
    onClick: () => router.push('/settings')
  }
]);

const activeKey = computed(() => {
    // Map route path to key
    if (route.path.includes('/rollcall')) return 'rollcall';
    if (route.path.includes('/lottery')) return 'lottery';
    if (route.path.includes('/history')) return 'history';
    if (route.path.includes('/settings')) return 'settings';
    return null;
});

const themeIcon = computed(() => theme.value === 'dark' ? DarkModeOutlined : WbSunnyOutlined);
</script>

<template>
  <n-layout-sider
    bordered
    collapse-mode="width"
    :collapsed-width="64"
    :width="240"
    :collapsed="collapsed"
    show-trigger
    @collapse="collapsed = true"
    @expand="collapsed = false"
    class="h-100"
  >
    <div class="d-flex flex-column h-100">
        <div class="flex-grow-1"></div>

        <n-menu
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
          :value="activeKey"
        />
        
        <div class="mt-auto pa-4 d-flex justify-center">
            <n-button quaternary circle @click="toggleTheme">
                <template #icon>
                    <n-icon>
                        <component :is="themeIcon" />
                    </n-icon>
                </template>
            </n-button>
        </div>
    </div>
  </n-layout-sider>
</template>

<style scoped>
.h-100 {
    height: 100%;
}
.d-flex {
    display: flex;
}
.flex-column {
    flex-direction: column;
}
.pa-4 {
    padding: 16px;
}
.mt-auto {
    margin-top: auto;
}
.justify-center {
    justify-content: center;
}
.align-center {
    align-items: center;
}
.transition-all {
    transition: all 0.3s ease;
}
.app-title {
    font-family: 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    font-size: 1.5rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    background: linear-gradient(45deg, var(--n-color-primary), #36ad6a);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}
</style>
