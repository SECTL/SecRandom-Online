<script setup lang="ts">
import { ref, computed } from 'vue';
import { useDataStore } from '../stores/data';
import { useSettingsStore } from '../stores/settings';
import { storeToRefs } from 'pinia';
import { 
  NCard, 
  NTabs, 
  NTabPane, 
  NButton, 
  NIcon, 
  NTag, 
  NEmpty,
  NPopconfirm,
  NScrollbar,
  NSpace
} from 'naive-ui';
import { DeleteOutlined, HistoryToggleOffOutlined } from '@vicons/material';

const dataStore = useDataStore();
const settingsStore = useSettingsStore();
const { history } = storeToRefs(dataStore);
const { historyFontSize } = storeToRefs(settingsStore);

const historyViewMode = ref<'rollcall' | 'lottery'>('rollcall');

const filteredHistory = computed(() => {
    return history.value.filter(h => h.type === historyViewMode.value).sort((a, b) => {
        return new Date(b.time).getTime() - new Date(a.time).getTime();
    });
});

const handleClearHistory = () => {
    dataStore.history = dataStore.history.filter(h => h.type !== historyViewMode.value);
};
</script>

<template>
  <div class="h-100 d-flex flex-column pa-4">
      <div class="flex-grow-0 mb-4 d-flex align-center justify-space-between">
          <n-tabs
            v-model:value="historyViewMode"
            type="segment"
            animated
            class="flex-grow-1 mr-4"
            style="max-width: 400px"
          >
            <n-tab-pane name="rollcall" tab="点名记录" />
            <n-tab-pane name="lottery" tab="抽奖记录" />
          </n-tabs>
          
          <n-popconfirm @positive-click="handleClearHistory">
            <template #trigger>
                <n-button
                  type="error"
                  secondary
                  :disabled="filteredHistory.length === 0"
                  title="清空记录"
                >
                  <template #icon>
                    <n-icon><DeleteOutlined /></n-icon>
                  </template>
                  清空
                </n-button>
            </template>
            确定要清空当前类型的历史记录吗？
          </n-popconfirm>
      </div>
      
      <div class="flex-grow-1 overflow-hidden" style="position: relative">
          <n-scrollbar v-if="filteredHistory.length > 0">
              <div class="pa-1">
                  <n-card 
                    v-for="record in filteredHistory" 
                    :key="record.id" 
                    size="small" 
                    class="mb-3"
                    hoverable
                  >
                      <template #header>
                          <div class="d-flex justify-space-between align-center">
                              <span class="text-subtitle-1 font-weight-bold">{{ record.listName }}</span>
                              <span class="text-caption text-medium-emphasis" style="opacity: 0.6; font-size: 0.85em">{{ record.time }}</span>
                          </div>
                      </template>
                      
                      <n-space>
                          <n-tag
                            v-for="item in record.items"
                            :key="(item as any).data?.id || item.name"
                            :bordered="false"
                            type="primary"
                            :style="{ fontSize: `${historyFontSize}rem` }"
                          >
                              {{ item.name }}
                          </n-tag>
                      </n-space>
                  </n-card>
              </div>
          </n-scrollbar>
          
          <div v-else class="h-100 d-flex align-center justify-center">
              <n-empty :description="`暂无${historyViewMode === 'rollcall' ? '点名' : '抽奖'}记录`">
                  <template #icon>
                      <n-icon>
                          <HistoryToggleOffOutlined />
                      </n-icon>
                  </template>
              </n-empty>
          </div>
      </div>
  </div>
</template>

<style scoped>
.pa-4 {
    padding: 16px;
}
.mb-4 {
    margin-bottom: 16px;
}
.mb-3 {
    margin-bottom: 12px;
}
.mr-4 {
    margin-right: 16px;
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
.justify-center {
    justify-content: center;
}
.justify-space-between {
    justify-content: space-between;
}
.h-100 {
    height: 100%;
}
.w-100 {
    width: 100%;
}
.flex-grow-1 {
    flex-grow: 1;
}
.flex-grow-0 {
    flex-grow: 0;
}
.overflow-hidden {
    overflow: hidden;
}
</style>