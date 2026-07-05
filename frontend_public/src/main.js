import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'; // 引入路由設定

const app = createApp(App);

app.use(router); // 啟用路由功能
app.mount('#app');
