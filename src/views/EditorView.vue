<script setup lang="ts">
import { ref, onMounted, computed, h } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDataStore } from '../stores/data';
import type { ListItem, List } from '../types';
import * as XLSX from 'xlsx';
import { 
    NPageHeader, NCard, NInput, NInputNumber, NButton, NDataTable, NSpace, NIcon, useMessage, NDropdown,
    NModal, NForm, NFormItem, NAutoComplete, NCheckbox
} from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';
import { 
    SaveOutlined, 
    AddOutlined, 
    DeleteOutlined, 
    CloudUploadOutlined, 
    CloudDownloadOutlined,
    GridOnOutlined,
    ListAltOutlined,
    CodeOutlined,
    DescriptionOutlined
} from '@vicons/material';

const route = useRoute();
const router = useRouter();
const dataStore = useDataStore();
const message = useMessage();

const listId = route.params.id as string;
const list = ref<List | null>(null);

const items = ref<ListItem[]>([]);
const listName = ref('');
const listType = ref<'rollcall' | 'lottery' | undefined>(undefined);

const columns = computed<DataTableColumns<ListItem>>(() => {
  const cols: DataTableColumns<ListItem> = [
    {
        title: '存在',
        key: 'data.exist',
        width: 60,
        align: 'center',
        render(row, index) {
            return h(NCheckbox, {
                checked: (row as any).data.exist !== false, // default true
                onUpdateChecked(v) {
                    if (items.value[index]) {
                        (items.value[index] as any).data.exist = v;
                    }
                }
            });
        }
    },
    {
        title: '序号',
        key: 'data.id',
        width: 150,
        align: 'center',
        render(row, index) {
            return h(NInput, {
                value: (row as any).data.id,
                placeholder: '序号',
                onUpdateValue(v) {
                    if (items.value[index]) {
                        (items.value[index] as any).data.id = v;
                    }
                }
            });
        }
    },
    {
        title: '姓名',
        key: 'name',
        align: 'center',
        render(row, index) {
            return h(NInput, {
                value: row.name,
                placeholder: '姓名',
                onUpdateValue(v) {
                    if (items.value[index]) {
                        items.value[index].name = v;
                    }
                }
            });
        }
    }
  ];

  if (listType.value === 'lottery') {
      cols.push({
          title: '权重',
          key: 'data.weight',
          width: 150,
          align: 'center',
          render(row, index) {
              return h(NInputNumber, {
                  value: (row as any).data.weight || 1,
                  onUpdateValue(v) {
                      if (items.value[index]) {
                          (items.value[index] as any).data.weight = v || 1;
                      }
                  },
                  min: 1
              });
          }
      });
  } else {
      cols.push({
          title: '性别',
          key: 'data.gender',
          width: 80,
          align: 'center',
          render(row, index) {
              return h(NInput, {
                  value: (row as any).data.gender,
                  placeholder: '性别',
                  onUpdateValue(v) {
                      if (items.value[index]) {
                          (items.value[index] as any).data.gender = v;
                      }
                  }
              });
          }
      });
      cols.push({
          title: '小组',
          key: 'data.group',
          width: 120,
          align: 'center',
          render(row, index) {
              return h(NInput, {
                  value: (row as any).data.group,
                  placeholder: '小组',
                  onUpdateValue(v) {
                      if (items.value[index]) {
                          (items.value[index] as any).data.group = v;
                      }
                  }
              });
          }
      });
  }

  cols.push({
      title: '操作',
      key: 'actions',
      width: 100,
      align: 'center',
      render(_, index) {
          return h(NButton, {
              type: 'error',
              size: 'small',
              circle: true,
              onClick: () => removeItem(index)
          }, {
              icon: () => h(NIcon, null, { default: () => h(DeleteOutlined) })
          });
      }
  });
  
  return cols;
});

onMounted(() => {
  console.log('EditorView Mounted. ListId:', listId);
  const foundList = dataStore.lists.find(l => l.id === listId);
  console.log('Found List:', foundList);
  
  if (foundList) {
    list.value = JSON.parse(JSON.stringify(foundList)); // Deep copy
    if (list.value) {
        items.value = list.value.items || [];
        listName.value = list.value.name;
        listType.value = list.value.type;
        console.log('Items loaded:', items.value.length, items.value);
    }
  } else {
    console.warn('List not found, redirecting to home');
    router.push('/');
  }
});

const save = () => {
  if (!list.value) return;
  
  if (!listName.value.trim()) {
    message.error('请输入名单名称');
    return;
  }
  
  // Update store
  if (list.value && list.value.id) {
      dataStore.updateList(list.value.id, {
        name: listName.value,
        type: listType.value,
        items: items.value
      });
      message.success('保存成功');
  }
  
  router.push('/settings');
};

const removeItem = (index: number) => {
    items.value.splice(index, 1);
};

const showAddModal = ref(false);
const showImportModal = ref(false);
const pendingImportItems = ref<ListItem[]>([]);
const newItem = ref<any>({
    name: '',
    data: {
        id: '',
        gender: '',
        group: '',
        weight: 1,
        exist: true
    }
});

const openAddModal = () => {
    newItem.value = {
        name: '',
        data: {
            id: '',
            gender: '',
            group: '',
            weight: 1,
            exist: true
        }
    };
    showAddModal.value = true;
};

const confirmAddMember = () => {
    if (!newItem.value.name?.trim()) {
        message.warning('请输入姓名');
        return;
    }

    const item: any = {
        name: newItem.value.name.trim(),
        data: {
            exist: true
        }
    };

    // Common fields
    item.data.id = newItem.value.data.id;

    if (listType.value === 'lottery') {
        item.data.weight = newItem.value.data.weight || 1;
    } else {
        item.data.gender = newItem.value.data.gender;
        item.data.group = newItem.value.data.group;
    }

    items.value.push(item);

    message.success('添加成功');
    showAddModal.value = false;
};

const fileInput = ref<HTMLInputElement | null>(null);

const renderIcon = (icon: any) => {
    return () => h(NIcon, null, { default: () => h(icon) });
};

const exportOptions = [
    { label: '导出 Excel (.xlsx)', key: 'xlsx', icon: renderIcon(GridOnOutlined) },
    { label: '导出 Excel 97-2003 (.xls)', key: 'xls', icon: renderIcon(GridOnOutlined) },
    { label: '导出 CSV (.csv)', key: 'csv', icon: renderIcon(ListAltOutlined) },
    { label: '导出 JSON (.json)', key: 'json', icon: renderIcon(CodeOutlined) },
    { label: '导出 纯文本 (.txt) [仅姓名]', key: 'txt', icon: renderIcon(DescriptionOutlined) }
];

const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
};

const handleExport = (key: string) => {
    const filename = listName.value || 'list';
    if (key === 'txt') {
        const text = items.value.map(i => i.name).join('\n');
        downloadFile(text, `${filename}.txt`, 'text/plain');
    } else if (key === 'json') {
        const exportObj: Record<string, any> = {};
        items.value.forEach(item => {
            // Ensure data object is clean
            const data = { ...item.data };
            exportObj[item.name] = data;
        });
        const json = JSON.stringify(exportObj, null, 2);
        downloadFile(json, `${filename}.json`, 'application/json');
    } else {
        // xlsx, xls, csv
        const data = items.value.map(item => {
            const row: any = {
                'ID': (item as any).data.id,
                '姓名': item.name,
                '存在': (item as any).data.exist ? '是' : '否'
            };
            if (listType.value === 'lottery') {
                row['权重'] = (item as any).data.weight;
            } else {
                row['性别'] = (item as any).data.gender;
                row['小组'] = (item as any).data.group;
            }
            return row;
        });
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        XLSX.writeFile(wb, `${filename}.${key}`);
    }
};

const triggerImport = () => {
  fileInput.value?.click();
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (e) => {
          try {
              const content = e.target?.result as string;
              const jsonData = JSON.parse(content);
              
              const newItems: ListItem[] = [];
              
              if (Array.isArray(jsonData)) {
                  // Handle Array format: [ { name: "Name", ... }, ... ]
                  jsonData.forEach((item: any) => {
                      if (item && typeof item === 'object') {
                          // Compatibility: Handle flat structure from old exports
                          if (item.data) {
                              newItems.push(item as ListItem);
                          } else {
                              // Migration logic for flat JSON
                              let idVal = item.studentId || item.id;
                              
                              newItems.push({
                                  name: item.name || 'Unknown',
                                  data: {
                                      id: String(idVal || ''),
                                      gender: item.gender,
                                      group: item.group,
                                      weight: item.weight,
                                      exist: item.exist !== undefined ? item.exist : true
                                  }
                              } as ListItem);
                          }
                      }
                  });
              } else {
                  // Handle Key-Value format: { "Name": { id: ... } }
                  for (const key in jsonData) {
                      if (Object.prototype.hasOwnProperty.call(jsonData, key)) {
                          const val = jsonData[key];
                          if (typeof val === 'object' && val !== null) {
                              newItems.push({
                                  name: key,
                                  data: val.data || {
                                      id: String(val.id || val.studentId || ''),
                                      gender: val.gender,
                                      group: val.group,
                                      weight: val.weight,
                                      exist: val.exist !== undefined ? val.exist : true
                                  }
                              } as ListItem);
                          }
                      }
                  }
              }
              
              if (newItems.length > 0) {
                  pendingImportItems.value = newItems;
                  showImportModal.value = true;
              } else {
                  message.warning('未在 JSON 中找到有效数据');
              }
          } catch(err) {
              console.error(err);
              message.error('JSON 解析失败');
          }
          target.value = '';
      };
      reader.readAsText(file);
      return;
  }

  if (file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (e) => {
          const content = e.target?.result as string;
          const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
          
          const newItems: ListItem[] = lines.map(line => ({
              name: line.trim(),
              data: {
                  exist: true,
                  weight: 1
              }
          }));

          if (newItems.length > 0) {
              pendingImportItems.value = newItems;
              showImportModal.value = true;
          } else {
              message.warning('文件为空');
          }
          target.value = '';
      };
      reader.readAsText(file);
      return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const data = new Uint8Array(e.target?.result as ArrayBuffer);
    const workbook = XLSX.read(data, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) return;
    const worksheet = workbook.Sheets[firstSheetName];
    if (!worksheet) return;
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

    if (jsonData.length < 1) return;
    
    // Check if first row is header
    const firstRowData = jsonData[0];
    if (!firstRowData) return;
    const firstRow = firstRowData.map(c => String(c).toLowerCase());
    let startRow = 0;
    
    let nameIdx = -1, idIdx = -1, weightIdx = -1, genderIdx = -1, groupIdx = -1, existIdx = -1;
    
    if (firstRow.some(c => 
        c.includes('name') || c.includes('姓名') || c.includes('奖品') || c.includes('名称') ||
        c.includes('id') || c.includes('学号') || c.includes('序号') ||
        c.includes('weight') || c.includes('权重') || c.includes('概率') ||
        c.includes('gender') || c.includes('性别') ||
        c.includes('group') || c.includes('小组') || c.includes('组别') ||
        c.includes('exist') || c.includes('存在')
    )) {
        startRow = 1;
        nameIdx = firstRow.findIndex(c => c.includes('name') || c.includes('姓名') || c.includes('奖品'));
        idIdx = firstRow.findIndex(c => c.includes('id') || c.includes('学号') || c.includes('工号') || c.includes('序号'));
        weightIdx = firstRow.findIndex(c => c.includes('weight') || c.includes('权重'));
        genderIdx = firstRow.findIndex(c => c.includes('gender') || c.includes('性别'));
        groupIdx = firstRow.findIndex(c => c.includes('group') || c.includes('小组') || c.includes('班级'));
        existIdx = firstRow.findIndex(c => c.includes('exist') || c.includes('存在'));
    } else {
        // Fallback: Check if first row is likely a header by checking if "weight" column is string
        // Assuming default weight column is index 2 or 1
        const possibleWeightVal = firstRowData[2] || firstRowData[1];
        if (typeof possibleWeightVal === 'string' && isNaN(Number(possibleWeightVal))) {
             // Heuristic: If we expect a number but get a string that isn't a number, it's likely a header
             // But we don't know column mapping.
             // Let's rely on checking if ALL columns are strings, which is common for headers
             if (firstRowData.every(c => typeof c === 'string')) {
                 // High chance it's a header, but we didn't match keywords.
                 // Let's try to see if the second row has numbers in expected places?
                 // For now, if user says header is imported, it means our check failed.
                 
                 // Let's just trust that if it's NOT a number where it SHOULD be a number, it's a header.
             }
        }
        
        // If we still can't determine, maybe we should just default startRow to 0
        // BUT user complained about header being imported.
        // So let's force check "Name" or "ID" more loosely?
        // Done above.
        
        // Default mapping: 0: Sequence/ID, 1: Name
        idIdx = 0;
        nameIdx = 1;
    }
    
    const newItems: ListItem[] = [];
    
    for (let i = startRow; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (!row || row.length === 0) continue;
        
        const name = row[nameIdx];
        // Skip if name is actually one of the header keywords (in case logic failed but we are inside loop)
        if (String(name) === '姓名' || String(name) === 'Name') continue;
        
        if (!name) continue;
        
        newItems.push({
            name: String(name),
            data: {
                id: idIdx > -1 ? String(row[idIdx] || '') : undefined,
                weight: weightIdx > -1 ? Number(row[weightIdx]) || 1 : 1,
                gender: genderIdx > -1 ? String(row[genderIdx] || '') : undefined,
                group: groupIdx > -1 ? String(row[groupIdx] || '') : undefined,
                exist: existIdx > -1 ? !(String(row[existIdx]).toLowerCase() === 'false' || String(row[existIdx]) === '否' || String(row[existIdx]) === '0') : true
            }
        } as ListItem);
    }
    
    if (newItems.length > 0) {
        pendingImportItems.value = newItems;
        showImportModal.value = true;
    } else {
        message.warning('文件为空');
    }
    
    target.value = '';
  };
  reader.readAsArrayBuffer(file);
};

const handleImportOverwrite = () => {
    items.value = pendingImportItems.value;
    message.success('导入成功（已覆盖）');
    showImportModal.value = false;
    pendingImportItems.value = [];
};

const handleImportAppend = () => {
    items.value = [...items.value, ...pendingImportItems.value];
    message.success('导入成功（已追加）');
    showImportModal.value = false;
    pendingImportItems.value = [];
};

const handleImportCancel = () => {
    message.info('已取消导入');
    showImportModal.value = false;
    pendingImportItems.value = [];
};
</script>

<template>
  <div class="h-100 d-flex flex-column pa-4">
      <n-page-header @back="router.push('/settings')" class="mb-4 flex-shrink-0">
          <template #title>
              编辑名单
          </template>
          <template #extra>
               <n-button type="primary" @click="save">
                   <template #icon>
                       <n-icon><SaveOutlined /></n-icon>
                   </template>
                   保存
               </n-button>
          </template>
      </n-page-header>

      <n-card class="mb-4 flex-shrink-0">
          <n-input v-model:value="listName" placeholder="名单名称" />
      </n-card>
      
      <n-card class="flex-grow-1 d-flex flex-column" content-style="flex: 1; display: flex; flex-direction: column; padding: 0; overflow: hidden;">
          <div class="pa-4 d-flex justify-space-between align-center border-b flex-shrink-0">
              <span class="text-h6">名单成员 ({{ items.length }})</span>
              <n-space>
                  <n-dropdown :options="exportOptions" @select="handleExport">
                      <n-button>
                          <template #icon>
                              <n-icon><CloudDownloadOutlined /></n-icon>
                          </template>
                          导出
                      </n-button>
                  </n-dropdown>

                  <n-button @click="triggerImport">
                      <template #icon>
                          <n-icon><CloudUploadOutlined /></n-icon>
                      </template>
                      导入
                  </n-button>
                  <input type="file" ref="fileInput" accept=".xlsx, .xls, .json, .csv, .txt" style="display: none" @change="handleFileUpload" />
                  
                  <n-button type="primary" @click="openAddModal">
                      <template #icon>
                          <n-icon><AddOutlined /></n-icon>
                      </template>
                      添加成员
                  </n-button>
              </n-space>
          </div>
          
          <div class="flex-grow-1 d-flex flex-column" style="min-height: 400px; overflow: auto;">
              <n-data-table
               :columns="columns"
               :data="items"
               :row-key="(row) => (row as any).data?.id || row.name"
               :bordered="false"
               :single-line="false"
               size="small"
               style="height: 100%;"
              />
          </div>
      </n-card>

      <n-modal v-model:show="showImportModal" preset="card" title="导入数据确认" style="width: 500px">
          <div>
              解析到 {{ pendingImportItems.length }} 条数据，请选择导入方式：
          </div>
          <template #footer>
              <n-space justify="end">
                  <n-button @click="handleImportCancel">取消</n-button>
                  <n-button type="info" @click="handleImportAppend">追加</n-button>
                  <n-button type="primary" @click="handleImportOverwrite">覆盖</n-button>
              </n-space>
          </template>
      </n-modal>

      <n-modal v-model:show="showAddModal" preset="card" title="添加成员" style="width: 500px">
          <n-form label-placement="left" label-width="80">
              <n-form-item label="序号">
                  <n-input v-model:value="newItem.data.id" placeholder="请输入序号或学号" @keydown.enter="confirmAddMember" />
              </n-form-item>
              <n-form-item label="姓名">
                  <n-input v-model:value="newItem.name" placeholder="请输入姓名" @keydown.enter="confirmAddMember" />
              </n-form-item>
              
              <template v-if="listType === 'lottery'">
                   <n-form-item label="权重">
                      <n-input-number v-model:value="newItem.data.weight" :min="1" placeholder="权重" style="width: 100%" @keydown.enter="confirmAddMember" />
                   </n-form-item>
              </template>
              <template v-else>
                  <n-form-item label="性别">
                      <n-auto-complete
                          v-model:value="newItem.data.gender"
                          :options="[{label: '男', value: '男'}, {label: '女', value: '女'}]"
                          placeholder="请输入或选择性别"
                          @keydown.enter="confirmAddMember"
                      />
                  </n-form-item>
                  <n-form-item label="小组">
                      <n-input v-model:value="newItem.data.group" placeholder="请输入小组名称" @keydown.enter="confirmAddMember" />
                  </n-form-item>
              </template>
          </n-form>
          
          <template #footer>
              <n-space justify="end">
                  <n-button @click="showAddModal = false">取消</n-button>
                  <n-button type="primary" @click="confirmAddMember">确定</n-button>
              </n-space>
          </template>
      </n-modal>
  </div>
</template>

<style scoped>
.h-100 { height: 100%; }
.d-flex { display: flex; }
.flex-column { flex-direction: column; }
.flex-grow-1 { flex-grow: 1; }
.flex-shrink-0 { flex-shrink: 0; }
.pa-4 { padding: 16px; }
.mb-4 { margin-bottom: 16px; }
.justify-space-between { justify-content: space-between; }
.align-center { align-items: center; }
.border-b { border-bottom: 1px solid rgba(255, 255, 255, 0.09); }
.overflow-hidden { overflow: hidden; }
.overflow-y-auto { overflow-y: auto; }
.absolute-fill {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
}
</style>
