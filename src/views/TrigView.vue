<template>
  <div class="series-page fade-up">
    <div class="page-top">
      <div>
        <span class="badge badge-trig">Trigonométrica</span>
        <h1 class="page-title">Seno Trigonométrico</h1>
        <p class="page-sub mono">sin(x) evaluado en n puntos equidistantes en [0, 2π]</p>
      </div>
      <div class="stats">
        <div class="stat">
          <div class="sv trig-col">{{ store.countTrig }}</div>
          <div class="sl">registros</div>
        </div>
        <div class="stat">
          <div class="sv">{{ reps }}</div>
          <div class="sl">repeticiones</div>
        </div>
        <div class="stat">
          <div class="sv">{{ avgErr }}</div>
          <div class="sl">error promedio</div>
        </div>
      </div>
    </div>

    <div class="card big-chart" style="border-color: rgba(255, 107, 107, 0.25)">
      <SeriesChart :data="store.trig" serie="trig" :showError="true" />
    </div>

    <div class="card error-chart">
      <div class="section-label">Error (Euler forward vs exacto)</div>
      <div style="height: 180px; position: relative">
        <canvas ref="errCanvas"></canvas>
      </div>
    </div>

    <div class="info-grid g3">
      <div class="card info-card">
        <div class="info-title">Fórmula</div>
        <div class="mono info-val small">sin(x) — valor exacto</div>
      </div>
      <div class="card info-card">
        <div class="info-title">Rango de evaluación</div>
        <div class="mono info-val trig-col">x ∈ [0, 2π]</div>
      </div>
      <div class="card info-card">
        <div class="info-title">Último valor</div>
        <div class="mono info-val trig-col">{{ ultimoValor }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
} from 'chart.js'
import { useSeriesStore } from '@/stores/seriesStore'
import SeriesChart from '@/components/SeriesChart.vue'
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
)

const store = useSeriesStore()
const reps = computed(() =>
  store.trig.length ? Math.max(...store.trig.map((d) => d.repeticion)) : 0,
)
const avgErr = computed(() => {
  if (!store.trig.length) return '—'
  return (store.trig.reduce((a, d) => a + d.error, 0) / store.trig.length).toExponential(4)
})
const ultimoValor = computed(() => store.trig.at(-1)?.valor?.toExponential(8) ?? '—')

const errCanvas = ref(null)
let errChart = null

function buildErrChart() {
  if (!errCanvas.value) return
  if (errChart) {
    errChart.destroy()
    errChart = null
  }
  errChart = new Chart(errCanvas.value.getContext('2d'), {
    type: 'line',
    data: {
      labels: store.trig.map((d) => d.nReg),
      datasets: [
        {
          label: 'Error',
          data: store.trig.map((d) => d.error),
          borderColor: '#a78bfa',
          backgroundColor: 'rgba(167,139,250,.1)',
          borderWidth: 1.5,
          pointRadius: 0,
          fill: true,
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 0 },
      plugins: { legend: { display: false } },
      scales: {
        x: {
          ticks: { color: '#4a6280', font: { family: "'Fira Code'", size: 9 }, maxTicksLimit: 10 },
          grid: { color: 'rgba(255,255,255,.03)' },
        },
        y: {
          ticks: { color: '#a78bfa', font: { family: "'Fira Code'", size: 9 } },
          grid: { color: 'rgba(255,255,255,.03)' },
        },
      },
    },
  })
}

onMounted(() => buildErrChart())
watch(
  () => store.trig.length,
  () => {
    if (!errChart) {
      buildErrChart()
      return
    }
    errChart.data.labels = store.trig.map((d) => d.nReg)
    errChart.data.datasets[0].data = store.trig.map((d) => d.error)
    errChart.update('none')
  },
)
onUnmounted(() => {
  if (errChart) errChart.destroy()
})
</script>

<style scoped>
.series-page {
  max-width: 1200px;
}
.page-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.25rem;
}
.page-title {
  font-family: var(--font-mono);
  font-size: 1.4rem;
  color: var(--text);
  margin: 0.3rem 0;
}
.page-sub {
  font-size: 0.8rem;
  color: var(--muted);
}
.mono {
  font-family: var(--font-mono);
}
.small {
  font-size: 0.78rem;
}
.stats {
  display: flex;
  gap: 1.25rem;
}
.stat {
  text-align: center;
}
.sv {
  font-family: var(--font-mono);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text);
}
.sl {
  font-size: 0.65rem;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.trig-col {
  color: var(--c-trig);
}
.big-chart {
  margin-bottom: 1.25rem;
}
.error-chart {
  margin-bottom: 1.25rem;
  padding: 1rem 1.25rem;
}
.section-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
  margin-bottom: 0.75rem;
}
.info-grid {
  margin-top: 0.25rem;
}
.info-card {
  padding: 1rem 1.25rem;
}
.info-title {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
  margin-bottom: 0.4rem;
}
.info-val {
  font-size: 0.9rem;
  color: var(--text);
}
</style>
