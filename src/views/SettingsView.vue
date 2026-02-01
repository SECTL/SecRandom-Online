<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDataStore } from '../stores/data';
import { useSettingsStore } from '../stores/settings';
import { storeToRefs } from 'pinia';
import { 
    NGrid, NGridItem, NCard, NList, NListItem, NThing, NButton, NIcon, NSlider, NPopconfirm, useMessage 
} from 'naive-ui';
import { AddOutlined, DeleteOutlined, EditOutlined } from '@vicons/material';

const router = useRouter();
const dataStore = useDataStore();
const settingsStore = useSettingsStore();
const message = useMessage();

const { lists } = storeToRefs(dataStore);
const { resultFontSize, remainingFontSize, historyFontSize } = storeToRefs(settingsStore);

const rollcallLists = computed(() => lists.value.filter(l => !l.type || l.type === 'rollcall'));
const lotteryLists = computed(() => lists.value.filter(l => l.type === 'lottery'));

const createList = (type: 'rollcall' | 'lottery') => {
  const newList = {
    id: Date.now().toString(),
    name: type === 'rollcall' ? '新点名名单' : '新抽奖名单',
    items: [],
    type: type
  };
  dataStore.lists.push(newList);
  goEdit(newList.id);
};

const goEdit = (id: string) => {
  router.push(`/editor/${id}`);
};

const deleteList = (id: string) => {
    const index = dataStore.lists.findIndex(l => l.id === id);
    if (index > -1) {
        dataStore.lists.splice(index, 1);
        message.success('删除成功');
    }
};

const clearData = () => {
    dataStore.clearHistory();
    message.success('历史记录已清除');
};
</script>

<template>
  <div class="h-100 pa-4 overflow-y-auto">
      <n-grid x-gap="16" y-gap="16" cols="1 800:2" responsive="screen">
          <!-- Roll Call Lists -->
          <n-grid-item>
              <n-card title="点名名单管理" class="h-100">
                  <template #header-extra>
                      <n-button type="primary" size="small" @click="createList('rollcall')">
                          <template #icon>
                              <n-icon><AddOutlined /></n-icon>
                          </template>
                          新建点名名单
                      </n-button>
                  </template>
                  
                  <n-list hoverable clickable>
                      <n-list-item v-for="list in rollcallLists" :key="list.id">
                          <template #prefix>
                              <n-icon size="20"><EditOutlined /></n-icon>
                          </template>
                          <n-thing :title="list.name" @click="goEdit(list.id)" style="cursor: pointer" />
                          <template #suffix>
                              <n-popconfirm @positive-click="deleteList(list.id)">
                                  <template #trigger>
                                      <n-button type="error" size="small" circle @click.stop>
                                          <template #icon>
                                              <n-icon><DeleteOutlined /></n-icon>
                                          </template>
                                      </n-button>
                                  </template>
                                  确定要删除该名单吗？
                              </n-popconfirm>
                          </template>
                      </n-list-item>
                      <div v-if="rollcallLists.length === 0" class="pa-4 text-center text-disabled">
                          暂无点名名单
                      </div>
                  </n-list>
              </n-card>
          </n-grid-item>

          <!-- Lottery Lists -->
          <n-grid-item>
              <n-card title="抽奖名单管理" class="h-100">
                  <template #header-extra>
                      <n-button type="primary" size="small" @click="createList('lottery')">
                          <template #icon>
                              <n-icon><AddOutlined /></n-icon>
                          </template>
                          新建抽奖名单
                      </n-button>
                  </template>
                  
                  <n-list hoverable clickable>
                      <n-list-item v-for="list in lotteryLists" :key="list.id">
                          <template #prefix>
                              <n-icon size="20"><EditOutlined /></n-icon>
                          </template>
                          <n-thing :title="list.name" @click="goEdit(list.id)" style="cursor: pointer" />
                          <template #suffix>
                              <n-popconfirm @positive-click="deleteList(list.id)">
                                  <template #trigger>
                                      <n-button type="error" size="small" circle @click.stop>
                                          <template #icon>
                                              <n-icon><DeleteOutlined /></n-icon>
                                          </template>
                                      </n-button>
                                  </template>
                                  确定要删除该名单吗？
                              </n-popconfirm>
                          </template>
                      </n-list-item>
                      <div v-if="lotteryLists.length === 0" class="pa-4 text-center text-disabled">
                          暂无抽奖名单
                      </div>
                  </n-list>
              </n-card>
          </n-grid-item>

          <!-- Display Settings -->
          <n-grid-item>
              <n-card title="显示设置" class="h-100">
                  <div class="mb-4">
                      <div class="d-flex justify-space-between mb-1">
                          <span>抽取结果字号</span>
                          <span>{{ resultFontSize }}rem</span>
                      </div>
                      <n-slider v-model:value="resultFontSize" :min="1" :max="10" :step="0.5" />
                  </div>
                  
                  <div class="mb-4">
                      <div class="d-flex justify-space-between mb-1">
                          <span>剩余名单字号</span>
                          <span>{{ remainingFontSize }}rem</span>
                      </div>
                      <n-slider v-model:value="remainingFontSize" :min="0.5" :max="3" :step="0.1" />
                  </div>

                  <div class="mb-4">
                      <div class="d-flex justify-space-between mb-1">
                          <span>历史记录字号</span>
                          <span>{{ historyFontSize }}rem</span>
                      </div>
                      <n-slider v-model:value="historyFontSize" :min="0.5" :max="3" :step="0.1" />
                  </div>
              </n-card>
          </n-grid-item>
          
          <!-- Data Management -->
          <n-grid-item>
              <n-card title="数据管理" class="h-100">
                  <n-popconfirm @positive-click="clearData">
                      <template #trigger>
                          <n-button type="error" block>
                              <template #icon>
                                  <n-icon><DeleteOutlined /></n-icon>
                              </template>
                              清除所有历史记录
                          </n-button>
                      </template>
                      确定要清除所有历史记录吗？此操作不可恢复。
                  </n-popconfirm>
              </n-card>
          </n-grid-item>
      </n-grid>
  </div>
</template>

<style scoped>
.h-100 { height: 100%; }
.pa-4 { padding: 16px; }
.mb-4 { margin-bottom: 16px; }
.mb-1 { margin-bottom: 4px; }
.d-flex { display: flex; }
.justify-space-between { justify-content: space-between; }
.text-center { text-align: center; }
.text-disabled { color: rgba(128, 128, 128, 0.6); }
.overflow-y-auto { overflow-y: auto; }
</style>
