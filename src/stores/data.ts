import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { List, ListItem, DrawRecord } from '../types';

export const useDataStore = defineStore('data', () => {
  const lists = ref<List[]>([]);
  const history = ref<DrawRecord[]>([]);

  // Migration Logic (Call this on app start)
  function checkMigration() {
    // 1. Check if lists need structural migration
    if (lists.value.length > 0) {
        let migrated = false;
        lists.value = lists.value.map(l => {
            const newItems = l.items.map((item: any) => {
                if (item.data) return item; // Already migrated to nested structure
                migrated = true;
                
                const newItem: any = {
                    name: item.name,
                    data: {}
                };

                if (l.type === 'lottery') {
                    newItem.data.weight = item.weight;
                    newItem.data.sequence = item.sequence;
                    newItem.data.exist = item.exist !== undefined ? item.exist : true;
                } else {
                    // Rollcall
                    newItem.data.id = item.studentId || (item.id && String(item.id).length < 30 ? item.id : '');
                    newItem.data.gender = item.gender;
                    newItem.data.group = item.group;
                    newItem.data.exist = item.exist !== undefined ? item.exist : true;
                }
                
                return newItem as ListItem;
            });
            return { ...l, items: newItems };
        });
        if (migrated) {
            console.log('Migrated data structure to nested');
        }
    }

    if (lists.value.length === 0) {
        const savedLists = localStorage.getItem('secrandom_lists');
        if (savedLists) {
            try {
                const parsedLists = JSON.parse(savedLists);
                // Simple migration logic
                lists.value = parsedLists.map((l: any) => {
                    let items: ListItem[] = [];
                    if (l.items && l.items.length > 0) {
                        if (typeof l.items[0] === 'string') {
                            items = (l.items as string[]).map(s => ({ name: s, data: { exist: true } }));
                        } else {
                            // Migrate item structure
                            items = l.items.map((i: any) => {
                                if (i.data) return i; // Already nested
                                const newItem: any = {
                                    name: i.name,
                                    data: {}
                                };
                                const exist = i.exist !== undefined ? i.exist : true;
                                if (l.type === 'lottery') {
                                    newItem.data.weight = i.weight;
                                    newItem.data.sequence = i.sequence;
                                    newItem.data.exist = exist;
                                } else {
                                    newItem.data.id = i.studentId || (i.id && String(i.id).length < 30 ? i.id : '');
                                    newItem.data.gender = i.gender;
                                    newItem.data.group = i.group;
                                    newItem.data.exist = exist;
                                }
                                return newItem;
                            });
                        }
                    }
                    return { ...l, items, type: l.type || 'rollcall' };
                });
            } catch (e) {
                console.error('Migration failed', e);
            }
        } else {
            // Default lists
            lists.value = [
              {
                id: 'default-rollcall', 
                name: '示例点名名单', 
                items: Array.from({ length: 50 }, (_, i) => {
                  const seq = i + 1;
                  const gender = Math.random() > 0.5 ? '男' : '女';
                  const groups = ['第一小组','第二小组','第三小组','第四小组','第五小组','第六小组','第七小组','第八小组','第九小组'];
                  const group = groups[Math.floor(Math.random() * groups.length)];
                  return {
                    name: `学生${String(seq).padStart(2, '0')}`,
                    data: {
                        id: String(seq), 
                        gender,
                        group,
                        exist: true
                    }
                  };
                }),
                type: 'rollcall'
              },
              {
                id: 'default-lottery', 
                name: '示例抽奖名单', 
                items: ['一等奖', '二等奖', '三等奖', '参与奖'].map((s, idx) => ({ 
                    name: s, 
                    data: {
                        exist: true, 
                        weight: 1, 
                        sequence: String(idx)
                    }
                })),
                type: 'lottery'
              }
            ];
        }
    }
    
    if (history.value.length === 0) {
        const savedHistory = localStorage.getItem('secrandom_history');
        if (savedHistory) {
             try {
                const parsedHistory = JSON.parse(savedHistory);
                history.value = parsedHistory.map((h: any) => {
                    let items: ListItem[] = [];
                    if (h.items && h.items.length > 0) {
                        if (typeof h.items[0] === 'string') {
                            items = (h.items as string[]).map(s => ({ name: s, data: {} }));
                        } else {
                             items = h.items.map((i: any) => ({
                                name: i.name,
                                data: i.data || {
                                    id: i.studentId || (i.id && String(i.id).length < 30 ? i.id : undefined)
                                }
                            }));
                        }
                    }
                    return { ...h, items, type: h.type || 'rollcall' };
                });
             } catch(e) { console.error('History migration failed', e); }
        }
    }
  }

  function addList(list: List) {
    lists.value.push(list);
  }

  function updateList(id: string, updates: Partial<List>) {
    const index = lists.value.findIndex(l => l.id === id);
    if (index !== -1) {
      const existingList = lists.value[index];
      if (existingList) {
        lists.value[index] = { 
          ...existingList, 
          ...updates, 
          id: existingList.id,
          name: updates.name || existingList.name,
          items: updates.items || existingList.items
        };
      }
    }
  }

  function deleteList(id: string) {
    lists.value = lists.value.filter(l => l.id !== id);
  }

  function addHistory(record: DrawRecord) {
    history.value.unshift(record);
    if (history.value.length > 50) history.value.pop();
  }

  function clearHistory() {
    history.value = [];
  }

  return {
    lists,
    history,
    checkMigration,
    addList,
    updateList,
    deleteList,
    addHistory,
    clearHistory
  };
}, {
  persist: {
    key: 'secrandom_data',
    storage: localStorage,
  }
});
