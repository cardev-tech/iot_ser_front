<template>
  <div class="series-page fade-up">
    <div class="page-top">
      <div>
        <span class="badge badge-inv">Inversa</span>
        <h1 class="page-title">Arcotangente — Serie de Leibniz</h1>
        <p class="page-sub mono">atan(x) ≈ Σ (-1)ᵏ · x^(2k+1) / (2k+1) &nbsp;·&nbsp; x=1 → π/4</p>
      </div>
      <div class="stats">
        <div class="stat">
          <div class="sv inv-col">{{ store.countInv }}</div>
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

    <div class="card big-chart" style="border-color: rgba(255, 217, 61, 0.25)">
      <SeriesChart :data="store.inv" serie="inv" :showError="true" />
    </div>

    <div class="card error-chart">
      <div class="section-label">Convergencia del error hacia π/4</div>
      <div style="height: 180px; position: relative"><canvas ref="errCanvas"></canvas></div>
    </div>

    <div class="info-grid g3">
      <div class="card info-card">
        <div class="info-title">Fórmula</div>
        <div class="mono info-val small">atan(1) = Σₖ (-1)ᵏ/(2k+1)</div>
      </div>
      <div class="card info-card">
        <div class="info-title">Valor exacto (π/4)</div>
        <div class="mono info-val inv-col">{{ exacto }}</div>
      </div>
      <div class="card info-card">
        <div class="info-title">Último valor aproximado</div>
        <div class="mono info-val inv-col">{{ ultimoValor }}</div>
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
  store.inv.length ? Math.max(...store.inv.map((d) => d.repeticion)) : 0,
)
const avgErr = computed(() => {
  if (!store.inv.length) return '—'
  return (store.inv.reduce((a, d) => a + d.error, 0) / store.inv.length).toExponential(4)
})
const exacto = computed(() => (Math.PI / 4).toFixed(10))
const ultimoValor = computed(() => store.inv.at(-1)?.valor?.toExponential(8) ?? '—')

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
      labels: store.inv.map((d) => d.nReg),
      datasets: [
        {
          label: 'Error',
          data: store.inv.map((d) => d.error),
          borderColor: '#ffd93d',
          backgroundColor: 'rgba(255,217,61,.08)',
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
          ticks: { color: '#ffd93d', font: { family: "'Fira Code'", size: 9 } },
          grid: { color: 'rgba(255,255,255,.03)' },
        },
      },
    },
  })
}

onMounted(() => buildErrChart())
watch(
  () => store.inv.length,
  () => {
    if (!errChart) {
      buildErrChart()
      return
    }
    errChart.data.labels = store.inv.map((d) => d.nReg)
    errChart.data.datasets[0].data = store.inv.map((d) => d.error)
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
.inv-col {
  color: var(--c-inv);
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
