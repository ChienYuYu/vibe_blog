<!-- src/App.vue -->
<template>
  <div class="blog-public-wrapper">
    <!-- ==================== 1. 頂部 Banner 區 ==================== -->
    <header class="blog-banner" :style="bannerStyle">
      <div class="banner-overlay">
        <!-- 點擊標題可以回到首頁 -->
        <router-link to="/" class="brand-link">
          <h1 class="blog-title">{{ profile.display_name || '我的技術部落格' }}</h1>
        </router-link>
        <p class="blog-slogan">{{ profile.slogan || '保持渴望，保持愚蠢。' }}</p>
      </div>
    </header>

    <!-- ==================== 2. 主內容佈局 ==================== -->
    <div class="blog-container">
      <main class="blog-main-layout">
        
        <!-- 【左側/中間：動態路由顯示區】 -->
        <section class="articles-column">
          <!-- 關鍵：這裡會根據網址，自動渲染 PostList 或 PostDetail -->
          <router-view />
        </section>

        <!-- 【右側：大頭照關於我區塊（維持全站固定）】 -->
        <aside class="sidebar-column">
          <div class="about-me-card">
            <div class="avatar-container">
              <img :src="avatarUrl" alt="Avatar" />
            </div>
            <h3 class="author-name">{{ profile.display_name || '管理員' }}</h3>
            <div class="author-bio">{{ profile.bio || '這個人很懶，還沒有填寫自我介紹。' }}</div>
          </div>
        </aside>

      </main>
    </div>

    <!-- ==================== 3. 最底部 Footer ==================== -->
    <footer class="blog-footer">
      <p>© 2026 {{ profile.display_name }} - Powered by Node.js & Vue 3</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import api from './api';

const BACKEND_URL = 'http://localhost:3000';
const profile = reactive({ display_name: '', bio: '', slogan: '', avatar: '', banner: '' });

const bannerStyle = computed(() => {
  if (profile.banner) return { backgroundImage: `url(${BACKEND_URL}${profile.banner})` };
  return { background: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)' };
});

const avatarUrl = computed(() => {
  if (profile.avatar) return `${BACKEND_URL}${profile.avatar}`;
  return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150';
});

onMounted(() => {
  fetchProfile();
});

const fetchProfile = async () => {
  try {
    const res = await api.get('/profile');
    Object.assign(profile, res.data);
  } catch (err) {
    console.error('讀取個人資訊失敗', err);
  }
};
</script>

<style scoped>
/* 基礎樣式重設 */
.blog-public-wrapper { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; background-color: #f7f9fa; min-height: 100vh; display: flex; flex-direction: column; color: #2c3e50; }
.blog-banner { height: 380px; background-size: cover; background-position: center; position: relative; flex-shrink: 0; }
.banner-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.45); display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; text-align: center; padding: 20px; }
.brand-link { text-decoration: none; color: white; }
.blog-title { font-size: 3rem; margin: 0 0 15px 0; font-weight: 700; letter-spacing: 2px; text-shadow: 0 2px 10px rgba(0,0,0,0.3); }
.blog-slogan { font-size: 1.25rem; margin: 0; opacity: 0.9; letter-spacing: 1px; }

.blog-container { max-width: 1200px; width: 100%; margin: 0 auto; padding: 40px 20px; flex: 1; box-sizing: border-box; }
.blog-main-layout { display: grid; grid-template-columns: 1fr 320px; gap: 40px; }

@media (max-width: 900px) {
  .blog-main-layout { grid-template-columns: 1fr; }
  .blog-banner { height: 260px; }
  .blog-title { font-size: 2rem; }
}

.articles-column { min-width: 0; }
.sidebar-column { flex-shrink: 0; }
.about-me-card { background: white; border-radius: 10px; padding: 30px; text-align: center; box-shadow: 0 4px 15px rgba(0,0,0,0.03); position: sticky; top: 30px; }
.avatar-container { width: 120px; height: 120px; border-radius: 50%; overflow: hidden; margin: 0 auto 20px auto; border: 4px solid #f0f2f5; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
.avatar-container img { width: 100%; height: 100%; object-fit: cover; }
.author-name { margin: 0 0 12px 0; font-size: 1.3rem; color: #2c3e50; }
.author-bio { font-size: 0.95rem; line-height: 1.6; color: #7f8c8d; text-align: justify; white-space: pre-wrap; }

.blog-footer { background: #2c3e50; color: #a4b0be; text-align: center; padding: 25px 20px; font-size: 0.9rem; margin-top: auto; flex-shrink: 0; }
.blog-footer p { margin: 0; }
</style>