<template>
  <div class="shell">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="logo">
        <div class="logo-mark">∿</div>
        <div>
          <div class="logo-name">IoT Series</div>
          <div class="logo-tag">Tiempo real</div>
        </div>
      </div>

      <div class="sse-status">
        <span :class="store.sseConnected ? 'dot-live' : 'dot-off'"></span>
        <span>{{ store.sseConnected ? 'Live · SSE' : 'Desconectado' }}</span>
      </div>

      <nav class="nav">
        <RouterLink to="/" class="nav-link"><span>⬡</span> Dashboard</RouterLink>
        <RouterLink to="/taylor" class="nav-link taylor"><span>∑</span> Taylor Coseno</RouterLink>
        <RouterLink to="/trig" class="nav-link trig"><span>∿</span> Trig. Seno</RouterLink>
        <RouterLink to="/inv" class="nav-link inv"><span>∂</span> Arcotangente</RouterLink>
        <RouterLink to="/tabla" class="nav-link"><span>▦</span> Tabla de datos</RouterLink>
      </nav>

      <div class="sidebar-stats">
        <div class="sstat">
          <div class="sval taylor-col">{{ store.countTaylor }}</div>
          <div class="slbl">Taylor</div>
        </div>
        <div class="sstat">
          <div class="sval trig-col">{{ store.countTrig }}</div>
          <div class="slbl">Trig</div>
        </div>
        <div class="sstat">
          <div class="sval inv-col">{{ store.countInv }}</div>
          <div class="slbl">Inv</div>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <main class="main">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useSeriesStore } from '@/stores/seriesStore'

const store = useSeriesStore()

onMounted(async () => {
  await store.cargarHistorico()
  store.conectarSSE()
})
onUnmounted(() => store.desconectarSSE())
</script>

<style scoped>
.shell {
  display: flex;
  min-height: 100vh;
}

/* ── Sidebar ── */
.sidebar {
  width: 210px;
  min-height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  background: var(--bg-panel);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 1.25rem 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0 1.1rem 1.1rem;
  border-bottom: 1px solid var(--border);
}
.logo-mark {
  font-size: 2rem;
  color: var(--c-taylor);
  line-height: 1;
}
.logo-name {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text);
}
.logo-tag {
  font-size: 0.65rem;
  color: var(--muted);
  letter-spacing: 0.05em;
}

.sse-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.1rem;
  font-size: 0.72rem;
  color: var(--muted);
  border-bottom: 1px solid var(--border);
}

.nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.75rem 0.6rem;
}
.nav-link {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.58rem 0.75rem;
  border-radius: 8px;
  color: var(--muted);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.18s;
}
.nav-link span {
  width: 18px;
  text-align: center;
}
.nav-link:hover {
  color: var(--text);
  background: rgba(255, 255, 255, 0.04);
}
.nav-link.router-link-active {
  background: rgba(0, 255, 180, 0.08);
  color: var(--c-taylor);
}
.nav-link.taylor.router-link-active {
  color: var(--c-taylor);
}
.nav-link.trig.router-link-active {
  color: var(--c-trig);
  background: rgba(255, 107, 107, 0.08);
}
.nav-link.inv.router-link-active {
  color: var(--c-inv);
  background: rgba(255, 217, 61, 0.08);
}

.sidebar-stats {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  padding: 0.75rem;
  border-top: 1px solid var(--border);
  gap: 0.25rem;
}
.sstat {
  text-align: center;
}
.sval {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 600;
}
.slbl {
  font-size: 0.6rem;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.taylor-col {
  color: var(--c-taylor);
}
.trig-col {
  color: var(--c-trig);
}
.inv-col {
  color: var(--c-inv);
}

/* ── Main ── */
.main {
  margin-left: 210px;
  flex: 1;
  padding: 1.75rem;
}

/* Transitions */
.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
