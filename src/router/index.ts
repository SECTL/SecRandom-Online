import { createRouter, createWebHashHistory } from 'vue-router';
import DrawView from '../views/DrawView.vue';
import HistoryView from '../views/HistoryView.vue';
import SettingsView from '../views/SettingsView.vue';
import EditorView from '../views/EditorView.vue';

const routes = [
  { path: '/', redirect: '/rollcall' },
  { path: '/rollcall', name: 'RollCall', component: DrawView, props: { type: 'rollcall' } },
  { path: '/lottery', name: 'Lottery', component: DrawView, props: { type: 'lottery' } },
  { path: '/history', name: 'History', component: HistoryView },
  { path: '/settings', name: 'Settings', component: SettingsView },
  { path: '/editor/:id', name: 'Editor', component: EditorView, props: true }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

export default router;
