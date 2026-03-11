<template>
  <div class="dashboard fade-up">
    <!-- Header -->
    <div class="page-top">
      <div>
        <h1 class="page-title">Dashboard en tiempo real</h1>
        <p class="page-sub">Visualización de las 3 series matemáticas generadas por los clientes</p>
      </div>
      <div class="top-actions">
        <button class="btn btn-outline" @click="recargar">↺ Recargar histórico</button>
        <button class="btn btn-danger" @click="store.limpiarDatos()">✕ Limpiar pantalla</button>
      </div>
    </div>

    <!-- KPIs -->
    <div class="g3 kpis">
      <div class="card kpi taylor-border">
        <div class="kpi-icon">∑</div>
        <div class="kpi-val taylor-col">{{ store.countTaylor }}</div>
        <div class="kpi-lbl">Registros Taylor Coseno</div>
        <div class="kpi-sub">Últimos: {{ lastTaylor }}</div>
      </div>
      <div class="card kpi trig-border">
        <div class="kpi-icon">∿</div>
        <div class="kpi-val trig-col">{{ store.countTrig }}</div>
        <div class="kpi-lbl">Registros Seno Trig.</div>
        <div class="kpi-sub">Últimos: {{ lastTrig }}</div>
      </div>
      <div class="card kpi inv-border">
        <div class="kpi-icon">∂</div>
        <div class="kpi-val inv-col">{{ store.countInv }}</div>
        <div class="kpi-lbl">Registros Arcotangente</div>
        <div class="kpi-sub">Últimos: {{ lastInv }}</div>
      </div>
    </div>

    <!-- Charts -->
    <div class="charts-stack">
      <div class="card card-glow">
        <SeriesChart :data="store.taylor" serie="taylor" />
      </div>
      <div class="card">
        <SeriesChart :data="store.trig" serie="trig" />
      </div>
      <div class="card">
        <SeriesChart :data="store.inv" serie="inv" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useSeriesStore } from '@/stores/seriesStore'
import SeriesChart from '@/components/SeriesChart.vue'

const store = useSeriesStore()

const fmtLast = (arr) => (arr.length ? Number(arr.at(-1).valor).toExponential(4) : '—')
const lastTaylor = computed(() => fmtLast(store.taylor))
const lastTrig = computed(() => fmtLast(store.trig))
const lastInv = computed(() => fmtLast(store.inv))

async function recargar() {
  store.limpiarDatos()
  await store.cargarHistorico()
}
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.page-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.page-title {
  font-family: var(--font-mono);
  font-size: 1.5rem;
  color: var(--text);
}
.page-sub {
  font-size: 0.875rem;
  color: var(--muted);
  margin-top: 0.25rem;
}
.top-actions {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.kpis {
  margin-bottom: 1.5rem;
}
.kpi {
  text-align: center;
  padding: 1.25rem;
}
.kpi-icon {
  font-size: 1.6rem;
  margin-bottom: 0.4rem;
  opacity: 0.5;
}
.kpi-val {
  font-family: var(--font-mono);
  font-size: 2rem;
  font-weight: 700;
}
.kpi-lbl {
  font-size: 0.8rem;
  color: var(--muted);
  margin-top: 0.2rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.kpi-sub {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--muted);
  margin-top: 0.15rem;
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
.taylor-border {
  border-color: rgba(0, 255, 180, 0.25);
}
.trig-border {
  border-color: rgba(255, 107, 107, 0.25);
}
.inv-border {
  border-color: rgba(255, 217, 61, 0.25);
}

.charts-stack {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
</style>
