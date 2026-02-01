<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import { useDataStore } from '../stores/data';
import { useSettingsStore } from '../stores/settings';
import { storeToRefs } from 'pinia';
import type { ListItem } from '../types';
import { 
    NCard, NSelect, 
    NInputNumber, NButton, NTag, NIcon,
} from 'naive-ui';
import { 
    CasinoOutlined, 
    AssignmentIndOutlined,
    ExpandLessOutlined,
    CloseOutlined
} from '@vicons/material';

const props = defineProps<{
  type: 'rollcall' | 'lottery';
}>();

const dataStore = useDataStore();
const settingsStore = useSettingsStore();
const { lists, history } = storeToRefs(dataStore);
const { resultFontSize, remainingFontSize } = storeToRefs(settingsStore);

const selectedListId = ref<string | null>(null);
const count = ref(1);
const filterGroup = ref<string | null>(null);
const filterGender = ref<string | null>(null);
const isRolling = ref(false);
const currentRandomItem = ref<ListItem | null>(null);
const rollingItems = ref<ListItem[]>([]);
const result = ref<ListItem[]>([]);
const remainingItems = ref<ListItem[]>([]);
const rollInterval = ref<number | null>(null);
const isRemainingExpanded = ref(false);

const visibleRemainingItems = computed(() => {
    if (isRemainingExpanded.value) return remainingItems.value;
    return remainingItems.value.slice(0, 5);
});

const remainingListStyle = computed(() => {
    if (isRemainingExpanded.value) {
        return {
            top: 0,
            left: '64px',
            width: 'calc(100vw - 64px)',
            height: '100vh',
            zIndex: 100,
            borderRadius: 0
        };
    } else {
        return {
            bottom: '16px',
            left: '64px',
            width: '260px',
            zIndex: 10,
            maxHeight: '60vh'
        };
    }
});

const toggleRemaining = () => {
    isRemainingExpanded.value = !isRemainingExpanded.value;
};

console.log('DrawView mounted', props.type);
watch(lists, (l) => console.log('Lists changed:', l.length), { immediate: true });

const availableLists = computed(() => {
  return lists.value
    .filter(l => l.type === props.type || (!l.type && props.type === 'rollcall'))
    .map(l => ({ label: l.name, value: l.id }));
});

const currentList = computed(() => {
  return lists.value.find(l => l.id === selectedListId.value);
});

// Initialize selection
watch(availableLists, (newLists) => {
  const first = newLists[0];
  if (first && !selectedListId.value) {
    selectedListId.value = first.value;
  }
}, { immediate: true });

watch(() => props.type, () => {
    // Reset selection when type changes
    const first = availableLists.value[0];
    if (first) selectedListId.value = first.value;
    else selectedListId.value = null;
    result.value = [];
    remainingItems.value = [];
    count.value = 1;
});

const groupOptions = computed(() => {
  if (!currentList.value || currentList.value.type !== 'rollcall') return [];
  const s = new Set<string>();
  currentList.value.items.forEach(i => {
    if ((i as any).data?.group) s.add((i as any).data.group);
  });
  return Array.from(s).sort().map(g => ({ label: g, value: g }));
});

const genderOptions = [
    { label: '男', value: '男' },
    { label: '女', value: '女' }
];

const filteredItems = computed(() => {
  if (!currentList.value) return [];
  return currentList.value.items.filter(item => {
    const data = (item as any).data || {};
    if (data.exist === false) return false;
    if (filterGroup.value && data.group !== filterGroup.value) return false;
    if (filterGender.value && data.gender !== filterGender.value) return false;
    return true;
  });
});

// Sync remaining items when list/filters change
watch([filteredItems, selectedListId], () => {
    if (!isRolling.value && result.value.length === 0) {
        remainingItems.value = [...filteredItems.value];
    }
}, { immediate: true });


const maxCount = computed(() => {
  return filteredItems.value.length || 1;
});

// Drawing Logic
const startRoll = () => {
  if (remainingItems.value.length === 0) {
    alert('没有剩余名单可供抽取');
    return;
  }
  
  isRolling.value = true;
  result.value = [];
  
  const actualCount = Math.min(count.value, remainingItems.value.length);
  
  // Initialize rolling items immediately
  rollingItems.value = Array.from({ length: actualCount }, () => {
      const randomIndex = Math.floor(Math.random() * remainingItems.value.length);
      return remainingItems.value[randomIndex]!;
  });

  rollInterval.value = window.setInterval(() => {
    rollingItems.value = Array.from({ length: actualCount }, () => {
        const randomIndex = Math.floor(Math.random() * remainingItems.value.length);
        return remainingItems.value[randomIndex]!;
    });
  }, 50);
};

const stopRoll = () => {
  if (rollInterval.value) {
    clearInterval(rollInterval.value);
    rollInterval.value = null;
  }
  isRolling.value = false;
  currentRandomItem.value = null;

  // Logic to select items
  let selected: ListItem[] = [];
  const actualCount = Math.min(count.value, remainingItems.value.length);
  
  if (props.type === 'rollcall') {
      // Roll Call Logic
      const itemCounts = new Map<string, number>();
      filteredItems.value.forEach(i => itemCounts.set((i as any).data?.id || i.name, 0));
      
      history.value.forEach(record => {
          if (record.type === 'rollcall') {
               record.items.forEach(i => {
                   const id = (i as any).data?.id || i.name;
                   if (itemCounts.has(id)) {
                       itemCounts.set(id, (itemCounts.get(id) || 0) + 1);
                   }
               });
          }
      });
      
      const totalDraws = Array.from(itemCounts.values()).reduce((a, b) => a + b, 0);
      const totalPeople = itemCounts.size;
      const average = totalPeople > 0 ? totalDraws / totalPeople : 0;
      
      let candidates = remainingItems.value.filter(i => (itemCounts.get((i as any).data?.id || i.name) || 0) <= average);
      
      if (candidates.length < actualCount) {
          const needed = actualCount - candidates.length;
          const others = remainingItems.value.filter(i => !candidates.includes(i));
          others.sort((a, b) => (itemCounts.get((a as any).data?.id || a.name) || 0) - (itemCounts.get((b as any).data?.id || b.name) || 0));
          candidates = [...candidates, ...others.slice(0, needed)];
      }
      
      let pool = [...candidates];
      for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const temp = pool[i]!;
          pool[i] = pool[j]!;
          pool[j] = temp;
      }
      selected = pool.slice(0, actualCount);
      
  } else {
      // Lottery Logic
      let tempRemaining = [...remainingItems.value];
      
      for (let c = 0; c < count.value; c++) {
          if (tempRemaining.length === 0) break;
          
          const totalWeight = tempRemaining.reduce((sum, item) => sum + ((item as any).data?.weight || 1), 0);
          let random = Math.random() * totalWeight;
          
          let pickedIndex = -1;
          for (let i = 0; i < tempRemaining.length; i++) {
              const item = tempRemaining[i];
              if (item) {
                  random -= ((item as any).data?.weight || 1);
                  if (random <= 0) {
                      pickedIndex = i;
                      break;
                  }
              }
          }
          if (pickedIndex === -1 && tempRemaining.length > 0) pickedIndex = tempRemaining.length - 1;
          
          if (pickedIndex !== -1) {
              const selectedItem = tempRemaining[pickedIndex];
              if (selectedItem) {
                  selected.push(selectedItem);
                  tempRemaining.splice(pickedIndex, 1);
              }
          }
      }
  }

  result.value = selected;
  remainingItems.value = remainingItems.value.filter(i => !selected.some(s => ((s as any).data?.id || s.name) === ((i as any).data?.id || i.name)));
  
  dataStore.addHistory({
      id: crypto.randomUUID(),
      listName: currentList.value?.name || 'Unknown',
      items: selected,
      time: new Date().toLocaleString(),
      type: props.type
  });
};

const reset = () => {
    remainingItems.value = [...filteredItems.value];
    result.value = [];
};

const toggleRoll = () => {
    if (isRolling.value) stopRoll();
    else startRoll();
};

onUnmounted(() => {
    if (rollInterval.value) {
        clearInterval(rollInterval.value);
    }
});
</script>

<template>
    <div class="draw-view-container position-relative" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(100,100,100,0.1);">

    <!-- Layer 1: Result Display (Background/Main) -->
    <div class="result-layer position-absolute inset-0 d-flex align-center justify-center">
        <div class="result-content text-center">
             <!-- Rolling Animation -->
             <div v-if="isRolling" class="w-100 d-flex flex-column align-center justify-center">
                <div class="d-flex flex-wrap justify-center gap-4 w-100">
                    <div 
                        v-for="(item, index) in rollingItems" 
                        :key="index"
                        class="text-h1 font-weight-bold text-primary animate-pulse text-center"
                        :style="{ fontSize: `${resultFontSize * 1.5}rem`, minWidth: '200px' }"
                    >
                        {{ item.name }}
                    </div>
                </div>
             </div>

             <!-- Result Display -->
             <div v-else-if="result.length > 0" class="w-100 d-flex flex-column align-center justify-center">
                 <div class="d-flex flex-wrap justify-center gap-6 w-100">
                     <div 
                         v-for="item in result" 
                         :key="(item as any).data?.id || item.name"
                         class="text-h1 font-weight-bold text-primary animate-pop-in text-center"
                         :style="{ fontSize: `${resultFontSize * 1.5}rem`, minWidth: '200px' }"
                     >
                         {{ item.name }}
                     </div>
                 </div>
             </div>
             
             <!-- Idle State -->
             <div v-else class="text-center text-disabled opacity-50">
                 <n-icon size="120" color="#ccc">
                    <CasinoOutlined v-if="type === 'lottery'" />
                    <AssignmentIndOutlined v-else />
                 </n-icon>
                 <div class="text-h4 mt-4">准备就绪</div>
             </div>
        </div>
    </div>

    <!-- Layer 2: Remaining List -->
    <div 
        class="remaining-layer position-absolute transition-all" 
        :style="remainingListStyle"
    >
        <n-card 
            size="small" 
            class="h-100"
            :class="{ 'shadow-card': !isRemainingExpanded }"
            content-style="padding: 0; display: flex; flex-direction: column; height: 100%; overflow: hidden;"
            :bordered="false"
            :style="{ opacity: isRemainingExpanded ? 1 : 0.9 }"
        >
            <template #header>
                <div 
                    class="d-flex align-center justify-space-between" 
                    @click="!isRemainingExpanded ? toggleRemaining() : null"
                    :style="{ cursor: !isRemainingExpanded ? 'pointer' : 'default', userSelect: 'none' }"
                >
                    <div class="d-flex align-center gap-2">
                        <span>剩余名单</span>
                        <n-tag size="small" type="primary" round>{{ remainingItems.length }}</n-tag>
                    </div>
                    <n-icon v-if="!isRemainingExpanded" size="20" class="text-disabled">
                        <ExpandLessOutlined />
                    </n-icon>
                </div>
            </template>
            <div 
                class="pa-2 overflow-y-auto flex-grow-1 custom-scrollbar" 
                :class="{ 'd-flex flex-wrap gap-2': !isRemainingExpanded, 'remaining-grid': isRemainingExpanded }"
            >
                 <n-tag 
                    v-for="item in visibleRemainingItems" 
                    :key="(item as any).data?.id || item.name" 
                    size="medium" 
                    :bordered="false"
                    :color="isRemainingExpanded ? { color: 'transparent', textColor: 'var(--n-text-color)' } : undefined"
                    :style="{ fontSize: isRemainingExpanded ? '1.2rem' : `${remainingFontSize}rem` }"
                 >
                    {{ item.name }}
                 </n-tag>
                 <n-tag 
                    v-if="!isRemainingExpanded && remainingItems.length > 6"
                    size="medium"
                    type="info"
                    :style="{ fontSize: `${remainingFontSize}rem` }"
                 >
                    +{{ remainingItems.length - 6 }}
                 </n-tag>
                 <span v-if="remainingItems.length === 0" class="text-caption text-disabled pa-2 d-block">无剩余人员</span>
            </div>
            
            <div v-if="isRemainingExpanded" class="position-absolute" style="bottom: 32px; left: 32px; z-index: 200;">
                <n-button circle type="primary" size="large" @click="toggleRemaining" class="shadow-card">
                    <template #icon>
                        <n-icon><CloseOutlined /></n-icon>
                    </template>
                </n-button>
            </div>
        </n-card>
    </div>

    <!-- Layer 3: Controls (Right Bottom) -->
    <div class="controls-layer position-absolute" style="bottom: 16px; right: 16px; width: 320px; z-index: 20;">
        <n-card 
            size="medium"
            class="shadow-card"
        >
            <div class="d-flex flex-column gap-4">
                <n-select
                    v-model:value="selectedListId"
                    :options="availableLists"
                    placeholder="选择名单"
                />

              <template v-if="currentList && currentList.type === 'rollcall'">
                  <div class="filter-controls">
                      <n-select
                              v-if="groupOptions && groupOptions.length > 0"
                              v-model:value="filterGroup"
                              :options="groupOptions"
                              placeholder="分组"
                              clearable
                              size="small"
                              :consistent-menu-width="false"
                          />
                      <n-select
                          v-model:value="filterGender"
                          :options="genderOptions"
                          placeholder="性别"
                          clearable
                          size="small"
                          :consistent-menu-width="false"
                      />
                  </div>
              </template>

                <div class="d-flex align-center justify-space-between">
                    <span class="text-subtitle-2">抽取人数</span>
                    <n-input-number 
                        v-model:value="count" 
                        :min="1" 
                        :max="maxCount"
                        button-placement="both"
                        class="text-center"
                        style="width: 140px;"
                    />
                </div>

                <div class="d-flex gap-3 mt-2">
                    <n-button 
                        type="primary" 
                        size="large" 
                        class="flex-grow-1" 
                        @click="toggleRoll"
                    >
                        {{ isRolling ? '停止' : '开始' }}
                    </n-button>
                    
                    <n-button  
                        secondary
                        size="large"
                        @click="reset"
                        :disabled="isRolling"
                    >
                        重置
                    </n-button>
                </div>
            </div>
        </n-card>
    </div>
    
  </div>
</template>

<style scoped>
.draw-view-container {
    background-color: var(--n-color);
}
.position-relative { position: relative; }
.position-absolute { position: absolute; }
.inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
.h-100 { height: 100%; }
.w-100 { width: 100%; }
.d-flex { display: flex; }
.flex-column { flex-direction: column; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-space-between { justify-content: space-between; }
.text-center { text-align: center; }
.gap-2 { gap: 8px; }
.gap-3 { gap: 12px; }
.gap-4 { gap: 16px; }
.gap-6 { gap: 24px; }
.pa-2 { padding: 8px; }
.pa-4 { padding: 16px; }
.mt-2 { margin-top: 8px; }
.mt-4 { margin-top: 16px; }
.flex-grow-1 { flex-grow: 1; }
.flex-wrap { flex-wrap: wrap; }
.overflow-hidden { overflow: hidden; }
.overflow-y-auto { overflow-y: auto; }

.shadow-card {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.animate-pulse {
    animation: pulse 0.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: .7; transform: scale(0.98); }
}

.animate-pop-in {
    animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}
@keyframes popIn {
    0% { opacity: 0; transform: scale(0.5); }
    100% { opacity: 1; transform: scale(1); }
}

.text-h1 { font-size: 4rem; line-height: 1.1; }
.text-h4 { font-size: 2.125rem; }
.text-primary { color: var(--n-color-primary); }
.opacity-50 { opacity: 0.5; }

.transition-all {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: rgba(0,0,0,0.2);
    border-radius: 3px;
}
.remaining-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    column-gap: 4px;
    row-gap: 8px;
    align-content: center;
    justify-content: center;
    padding: 24px;
}
</style>
