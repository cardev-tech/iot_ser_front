<template>
  <div class="series-page fade-up">
    <div class="page-top">
      <div>
        <span class="badge badge-taylor">Taylor</span>
        <h1 class="page-title">Coseno de Taylor</h1>
        <p class="page-sub mono">
          cos(x) ≈ Σ (-1)ᵏ · x²ᵏ / (2k)! &nbsp;·&nbsp; evaluado en x = π/4
        </p>
      </div>
      <div class="stats">
        <div class="stat">
          <div class="sv taylor-col">{{ store.countTaylor }}</div>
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

    <div class="card card-glow big-chart">
      <SeriesChart :data="store.taylor" serie="taylor" :showError="true" />
    </div>

    <!-- Error detail chart -->
    <div class="card error-chart">
      <div class="section-label">Error absoluto por registro</div>
      <div style="height: 180px; position: relative">
        <canvas ref="errCanvas"></canvas>
      </div>
    </div>

    <div class="info-grid g3">
      <div class="card info-card">
        <div class="info-title">Fórmula</div>
        <div class="mono info-val small">cos(x) = Σₖ₌₀ⁿ (-1)ᵏ x²ᵏ / (2k)!</div>
      </div>
      <div class="card info-card">
        <div class="info-title">Valor exacto (x=π/4)</div>
        <div class="mono info-val taylor-col">{{ exacto }}</div>
      </div>
      <div class="card info-card">
        <div class="info-title">Último valor aproximado</div>
        <div class="mono info-val taylor-col">{{ ultimoValor }}</div>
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
  store.taylor.length ? Math.max(...store.taylor.map((d) => d.repeticion)) : 0,
)
const avgErr = computed(() => {
  if (!store.taylor.length) return '—'
  const avg = store.taylor.reduce((a, d) => a + d.error, 0) / store.taylor.length
  return avg.toExponential(4)
})
const exacto = computed(() => Math.cos(Math.PI / 4).toFixed(10))
const ultimoValor = computed(() => store.taylor.at(-1)?.valor?.toExponential(8) ?? '—')

// Error bar chart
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
      labels: store.taylor.map((d) => d.nReg),
      datasets: [
        {
          label: 'Error',
          data: store.taylor.map((d) => d.error),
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
  () => store.taylor.length,
  () => {
    if (!errChart) {
      buildErrChart()
      return
    }
    errChart.data.labels = store.taylor.map((d) => d.nReg)
    errChart.data.datasets[0].data = store.taylor.map((d) => d.error)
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
.taylor-col {
  color: var(--c-taylor);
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
