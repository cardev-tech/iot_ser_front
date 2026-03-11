<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <div class="chart-meta">
        <span class="badge" :class="badgeClass">{{ serieLabel }}</span>
        <span class="chart-subtitle">{{ subtitle }}</span>
      </div>
      <div class="chart-counters">
        <span class="cnt-item"
          ><span class="mono cnt-val" :style="{ color: lineColor }">{{ data.length }}</span>
          puntos</span
        >
        <span class="cnt-item"
          ><span class="mono cnt-val" style="color: var(--c-error)">{{ maxRep }}</span> reps</span
        >
      </div>
    </div>

    <div class="chart-body" ref="containerRef">
      <canvas ref="canvasRef"></canvas>
      <div v-if="data.length === 0" class="chart-empty">
        <div class="empty-icon">∿</div>
        <div>Esperando datos del cliente…</div>
        <div class="empty-sub">
          Corre el programa cliente y selecciona <strong>{{ serieLabel }}</strong>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
} from 'chart.js'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
)

const props = defineProps({
  data: { type: Array, default: () => [] }, // DataPoint[]
  serie: { type: String, default: 'taylor' },
  showError: { type: Boolean, default: true },
})

// ── Computed ─────────────────────────────────────────────────
const COLORS = { taylor: '#00ffb4', trig: '#ff6b6b', inv: '#ffd93d' }
const LABELS = { taylor: 'Taylor Coseno', trig: 'Seno Trigonométrico', inv: 'Arcotangente' }
const BADGES = { taylor: 'badge-taylor', trig: 'badge-trig', inv: 'badge-inv' }

const lineColor = computed(() => COLORS[props.serie] || '#00ffb4')
const serieLabel = computed(() => LABELS[props.serie] || props.serie)
const badgeClass = computed(() => BADGES[props.serie] || 'badge-taylor')
const subtitle = computed(() => `f(x) en tiempo · eje-x = tiempo (hora:min:seg)`)

const maxRep = computed(() =>
  props.data.length ? Math.max(...props.data.map((d) => d.repeticion || 1)) : 0,
)

// ── Chart ────────────────────────────────────────────────────
const canvasRef = ref(null)
const containerRef = ref(null)
let chart = null

function buildChart() {
  if (!canvasRef.value) return
  if (chart) {
    chart.destroy()
    chart = null
  }

  const ctx = canvasRef.value.getContext('2d')

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: 'f(x) — valor',
          data: [],
          borderColor: lineColor.value,
          backgroundColor: hexToRgba(lineColor.value, 0.08),
          borderWidth: 1.5,
          pointRadius: 0,
          pointHoverRadius: 4,
          fill: true,
          tension: 0.3,
          yAxisID: 'y',
        },
        ...(props.showError
          ? [
              {
                label: 'Error absoluto',
                data: [],
                borderColor: '#a78bfa',
                backgroundColor: 'rgba(167,139,250,0.05)',
                borderWidth: 1,
                pointRadius: 0,
                fill: false,
                tension: 0.3,
                borderDash: [4, 3],
                yAxisID: 'y2',
              },
            ]
          : []),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 0 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: { color: '#4a6280', font: { family: "'Fira Code'", size: 11 } },
        },
        tooltip: {
          backgroundColor: '#0c1420',
          borderColor: 'rgba(0,255,180,0.2)',
          borderWidth: 1,
          titleColor: '#e8f4ff',
          bodyColor: '#4a6280',
          titleFont: { family: "'Fira Code'" },
          callbacks: {
            title: (items) => `n_reg: ${items[0].label}`,
            label: (item) => ` ${item.dataset.label}: ${Number(item.raw).toExponential(6)}`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: '#4a6280', font: { family: "'Fira Code'", size: 10 }, maxTicksLimit: 12 },
          grid: { color: 'rgba(255,255,255,0.04)' },
        },
        y: {
          position: 'left',
          title: {
            display: true,
            text: 'f(x)',
            color: lineColor.value,
            font: { family: "'Fira Code'" },
          },
          ticks: { color: '#4a6280', font: { family: "'Fira Code'", size: 10 } },
          grid: { color: 'rgba(255,255,255,0.04)' },
        },
        ...(props.showError
          ? {
              y2: {
                position: 'right',
                title: {
                  display: true,
                  text: 'error',
                  color: '#a78bfa',
                  font: { family: "'Fira Code'" },
                },
                ticks: { color: '#a78bfa', font: { family: "'Fira Code'", size: 10 } },
                grid: { drawOnChartArea: false },
              },
            }
          : {}),
      },
    },
    plugins: [repetitionLinesPlugin],
  })
}

// ── Plugin: líneas de repetición ──────────────────────────────
const repetitionLinesPlugin = {
  id: 'repLines',
  afterDraw(chartInst) {
    if (!props.data.length) return
    const { ctx, chartArea, scales } = chartInst
    const xScale = scales.x
    if (!xScale) return

    // Encontrar puntos de cambio de repetición
    const changes = []
    let prevRep = null
    props.data.forEach((d, i) => {
      if (d.repeticion !== prevRep && prevRep !== null) changes.push({ idx: i, rep: d.repeticion })
      prevRep = d.repeticion
    })

    ctx.save()
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.font = "10px 'Fira Code'"
    ctx.fillStyle = 'rgba(255,255,255,0.4)'

    changes.forEach(({ idx, rep }) => {
      const x = xScale.getPixelForValue(idx)
      if (x < chartArea.left || x > chartArea.right) return
      ctx.beginPath()
      ctx.moveTo(x, chartArea.top)
      ctx.lineTo(x, chartArea.bottom)
      ctx.stroke()
      // Etiqueta "Rep N" en la parte superior
      ctx.fillText(`Rep ${rep}`, x + 3, chartArea.top + 12)
    })

    ctx.restore()
  },
}

// ── Actualizar datos ─────────────────────────────────────────
function updateChart() {
  if (!chart) return

  const labels = props.data.map((d) => d.nReg?.toString() || '')
  const vals = props.data.map((d) => d.valor)
  const errs = props.data.map((d) => d.error)

  chart.data.labels = labels
  chart.data.datasets[0].data = vals
  if (props.showError && chart.data.datasets[1]) {
    chart.data.datasets[1].data = errs
  }
  chart.update('none')
}

// ── Lifecycle ────────────────────────────────────────────────
onMounted(async () => {
  await nextTick()
  buildChart()
  updateChart()
})

watch(
  () => props.data.length,
  () => updateChart(),
)

onUnmounted(() => {
  if (chart) chart.destroy()
})

// ── Utils ────────────────────────────────────────────────────
function hexToRgba(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${a})`
}
</script>

<style scoped>
.chart-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.chart-meta {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}
.chart-subtitle {
  font-size: 0.72rem;
  color: var(--muted);
  font-family: var(--font-mono);
}

.chart-counters {
  display: flex;
  gap: 1rem;
}
.cnt-item {
  font-size: 0.75rem;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.cnt-val {
  font-size: 0.88rem;
  font-weight: 600;
}

.chart-body {
  position: relative;
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  height: 340px;
  overflow: hidden;
}
.chart-body canvas {
  width: 100% !important;
  height: 100% !important;
}

.chart-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: var(--muted);
  font-size: 0.875rem;
}
.empty-icon {
  font-size: 3rem;
  opacity: 0.18;
}
.empty-sub {
  font-size: 0.75rem;
  color: var(--muted);
}
</style>
