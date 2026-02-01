import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useSettingsStore = defineStore('settings', () => {
  const theme = ref<'dark' | 'light'>('dark');
  const resultFontSize = ref(3);
  const remainingFontSize = ref(0.9);
  const historyFontSize = ref(0.9);

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme.value);
  }
  
  function applyTheme() {
      document.documentElement.setAttribute('data-theme', theme.value);
  }

  function updateFontSize(type: 'result' | 'remaining' | 'history', value: number) {
    if (type === 'result') resultFontSize.value = value;
    else if (type === 'remaining') remainingFontSize.value = value;
    else historyFontSize.value = value;
  }

  return {
    theme,
    resultFontSize,
    remainingFontSize,
    historyFontSize,
    toggleTheme,
    applyTheme,
    updateFontSize
  };
}, {
  persist: true
});
