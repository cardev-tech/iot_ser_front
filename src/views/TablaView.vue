<template>
  <div class="tabla-view fade-up">
    <div class="page-top">
      <div>
        <h1 class="page-title">Tabla de registros</h1>
        <p class="page-sub">Todos los datos almacenados en la base de datos</p>
      </div>
      <div class="top-actions">
        <div class="tab-switcher">
          <button :class="['tab-btn', { active: tab === 'taylor' }]" @click="tab = 'taylor'">
            Taylor ({{ store.countTaylor }})
          </button>
          <button :class="['tab-btn', { active: tab === 'trig' }]" @click="tab = 'trig'">
            Seno Trig ({{ store.countTrig }})
          </button>
          <button :class="['tab-btn', { active: tab === 'inv' }]" @click="tab = 'inv'">
            Arcotang. ({{ store.countInv }})
          </button>
        </div>
        <!-- Botón para abrir el modal de reporte -->
        <button class="btn-reporte" @click="modalAbierto = true">
          📥 Exportar Excel
        </button>
      </div>
    </div>

    <!-- Stats row -->
    <div class="g3 stats-row">
      <div class="card mini-stat">
        <div class="ms-label">Registros visibles</div>
        <div class="ms-val mono" :style="{ color: activeColor }">{{ activeData.length }}</div>
      </div>
      <div class="card mini-stat">
        <div class="ms-label">Error mínimo</div>
        <div class="ms-val mono">{{ minErr }}</div>
      </div>
      <div class="card mini-stat">
        <div class="ms-label">Error máximo</div>
        <div class="ms-val mono err-col">{{ maxErr }}</div>
      </div>
    </div>

    <!-- Table -->
    <div class="card table-wrap">
      <div v-if="activeData.length === 0" class="empty">
        No hay registros de {{ tabLabel }}. Corre el cliente.
      </div>
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>n_reg</th>
            <th>Repetición</th>
            <th>{{ colLabel }}</th>
            <th>Error absoluto</th>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Usuario</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in activeData" :key="row.nReg" :class="{ 'rep-change': isRepChange(row) }">
            <td class="mono accent-col">{{ String(row.nReg).padStart(4, '0') }}</td>
            <td>
              <span class="rep-badge" :style="{ color: activeColor }">Rep {{ row.repeticion }}</span>
            </td>
            <td class="mono">{{ Number(row.valor).toExponential(8) }}</td>
            <td class="mono err-col">{{ Number(row.error).toExponential(6) }}</td>
            <td class="mono muted">{{ row.fecha }}</td>
            <td class="mono muted">{{ row.hora?.split('.')[0] }}</td>
            <td class="muted">{{ row.usuario }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ══════════════════════════════════════════════════════════ -->
    <!-- MODAL DE REPORTERÍA                                        -->
    <!-- ══════════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div v-if="modalAbierto" class="modal-overlay" @click.self="cerrarModal">
        <div class="modal-box">

          <!-- Header del modal -->
          <div class="modal-header">
            <div>
              <h2 class="modal-title">📊 Exportar Reporte Excel</h2>
              <p class="modal-sub">Configura los filtros y descarga el archivo con gráfica</p>
            </div>
            <button class="btn-cerrar" @click="cerrarModal">✕</button>
          </div>

          <!-- Formulario de filtros -->
          <div class="modal-body">

            <!-- Filtro: Serie -->
            <div class="filtro-group">
              <label class="filtro-label">Serie matemática</label>
              <div class="radio-group">
                <label v-for="op in opcionesSerie" :key="op.value" class="radio-item">
                  <input type="radio" v-model="filtros.serie" :value="op.value" />
                  <span class="radio-text">{{ op.label }}</span>
                </label>
              </div>
            </div>

            <!-- Filtro: Usuario -->
            <div class="filtro-group">
              <label class="filtro-label">Usuario / Cliente</label>
              <input
                v-model="filtros.usuario"
                type="text"
                class="filtro-input"
                placeholder="Ej: cliente_01  (vacío = todos)"
              />
            </div>

            <!-- Filtro: Rango de fechas -->
            <div class="filtro-row">
              <div class="filtro-group">
                <label class="filtro-label">Fecha desde</label>
                <input v-model="filtros.desde" type="date" class="filtro-input" />
              </div>
              <div class="filtro-group">
                <label class="filtro-label">Fecha hasta</label>
                <input v-model="filtros.hasta" type="date" class="filtro-input" />
              </div>
            </div>

            <!-- Preview de URL que se va a llamar -->
            <div class="url-preview">
              <span class="url-label">Endpoint:</span>
              <code class="url-text">{{ urlPreview }}</code>
            </div>
          </div>

          <!-- Footer del modal -->
          <div class="modal-footer">
            <button class="btn-cancelar" @click="cerrarModal">Cancelar</button>
            <button
              class="btn-descargar"
              :disabled="descargando"
              @click="descargarReporte"
            >
              <span v-if="descargando">⏳ Generando...</span>
              <span v-else>📥 Descargar Excel</span>
            </button>
          </div>

          <!-- Mensaje de error -->
          <div v-if="errorDescarga" class="error-msg">
            ⚠️ {{ errorDescarga }}
          </div>

        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useSeriesStore } from '@/stores/seriesStore'

const store = useSeriesStore()
const tab   = ref('taylor')

// ── Datos de la tabla ───────────────────────────────────────────────────────
const activeData = computed(() => store[tab.value] || [])
const tabLabel   = computed(() =>
  ({ taylor: 'Taylor Coseno', trig: 'Seno Trig.', inv: 'Arcotangente' })[tab.value]
)
const colLabel   = computed(() =>
  ({ taylor: 'Cos Taylor', trig: 'Sin Trig', inv: 'Arcotang.' })[tab.value]
)
const activeColor = computed(() =>
  ({ taylor: 'var(--c-taylor)', trig: 'var(--c-trig)', inv: 'var(--c-inv)' })[tab.value]
)
const minErr = computed(() => {
  if (!activeData.value.length) return '—'
  return Math.min(...activeData.value.map((d) => d.error)).toExponential(4)
})
const maxErr = computed(() => {
  if (!activeData.value.length) return '—'
  return Math.max(...activeData.value.map((d) => d.error)).toExponential(4)
})
function isRepChange(row) {
  const idx = activeData.value.indexOf(row)
  return idx > 0 && activeData.value[idx - 1].repeticion !== row.repeticion
}

// ── Modal de reportería ─────────────────────────────────────────────────────
const modalAbierto  = ref(false)
const descargando   = ref(false)
const errorDescarga = ref('')

const filtros = ref({
  serie:   'todos',
  usuario: '',
  desde:   '',
  hasta:   '',
})

const opcionesSerie = [
  { value: 'todos',  label: '📦 Todas las series' },
  { value: 'taylor', label: '📐 Taylor Coseno'    },
  { value: 'trig',   label: '〰️ Seno Trigonométrico' },
  { value: 'inv',    label: '🔁 Arcotangente Inversa' },
]

// Preview de la URL que se llamará al backend
const urlPreview = computed(() => {
  const base = '/api/reportes/excel'
  const params = new URLSearchParams()
  params.set('serie', filtros.value.serie)
  if (filtros.value.usuario) params.set('usuario', filtros.value.usuario)
  if (filtros.value.desde)   params.set('desde',   filtros.value.desde)
  if (filtros.value.hasta)   params.set('hasta',   filtros.value.hasta)
  return `${base}?${params.toString()}`
})

function cerrarModal() {
  if (descargando.value) return   // no cerrar si está descargando
  modalAbierto.value  = false
  errorDescarga.value = ''
}

async function descargarReporte() {
  descargando.value   = true
  errorDescarga.value = ''

  try {
    const response = await fetch(urlPreview.value)

    if (!response.ok) {
      throw new Error(`El servidor respondió con error ${response.status}`)
    }

    // Convertir la respuesta a blob y forzar la descarga
    const blob = await response.blob()
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')

    // Nombre del archivo con fecha actual
    const hoy = new Date().toISOString().split('T')[0]
    a.href     = url
    a.download = `reporte_${filtros.value.serie}_${hoy}.xlsx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    cerrarModal()
  } catch (err) {
    errorDescarga.value = err.message || 'Error al conectar con el servidor'
  } finally {
    descargando.value = false
  }
}
</script>

<style scoped>
/* ── Vista principal ── */
.tabla-view { max-width: 1200px; }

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
}
.page-sub {
  font-size: 0.875rem;
  color: var(--muted);
  margin-top: 0.2rem;
}
.top-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.tab-switcher { display: flex; gap: 0.5rem; }
.tab-btn {
  padding: 0.45rem 1rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--muted);
  font-family: var(--font-ui);
  font-size: 0.82rem;
  cursor: pointer;
  transition: all 0.18s;
}
.tab-btn:hover { color: var(--text); }
.tab-btn.active {
  background: rgba(0, 255, 180, 0.1);
  border-color: var(--c-taylor);
  color: var(--c-taylor);
}

/* Botón exportar */
.btn-reporte {
  padding: 0.45rem 1.1rem;
  border-radius: 8px;
  border: 1px solid #4ade80;
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
  font-size: 0.82rem;
  cursor: pointer;
  transition: all 0.18s;
  white-space: nowrap;
}
.btn-reporte:hover {
  background: rgba(74, 222, 128, 0.22);
}

/* ── Stats ── */
.stats-row { margin-bottom: 1.25rem; }
.mini-stat  { display: flex; justify-content: space-between; align-items: center; }
.ms-label   { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--muted); }
.ms-val     { font-size: 1rem; font-weight: 600; }

/* ── Tabla ── */
.accent-col { color: var(--c-taylor); font-weight: 600; }
.err-col    { color: #a78bfa; }
.muted      { color: var(--muted); }
.mono       { font-family: var(--font-mono); font-size: 0.82rem; }
.table-wrap { padding: 0; overflow-x: auto; }
.empty      { text-align: center; padding: 3rem; color: var(--muted); font-size: 0.9rem; }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  text-align: left; padding: 0.6rem 1rem;
  font-size: 0.68rem; letter-spacing: 0.08em;
  text-transform: uppercase; color: var(--muted);
  border-bottom: 1px solid var(--border);
}
.data-table td {
  padding: 0.55rem 1rem; font-size: 0.82rem;
  border-bottom: 1px solid rgba(255,255,255,0.03);
}
.data-table tr:last-child td    { border-bottom: none; }
.data-table tr:hover td         { background: rgba(255,255,255,0.02); }
.data-table tr.rep-change td    { border-top: 1px dashed rgba(255,255,255,0.12); }
.rep-badge { font-family: var(--font-mono); font-size: 0.72rem; font-weight: 600; }

/* ══════════════════════════════════════════════ */
/* MODAL                                          */
/* ══════════════════════════════════════════════ */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-box {
  background: var(--bg-card, #1a1a2e);
  border: 1px solid var(--border, rgba(255,255,255,0.1));
  border-radius: 16px;
  width: 100%;
  max-width: 540px;
  padding: 1.75rem;
  box-shadow: 0 24px 60px rgba(0,0,0,0.5);
  animation: slideUp 0.22s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0);    }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
}
.modal-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text, #fff);
  margin-bottom: 0.2rem;
}
.modal-sub {
  font-size: 0.78rem;
  color: var(--muted, #888);
}
.btn-cerrar {
  background: transparent;
  border: none;
  color: var(--muted, #888);
  font-size: 1.1rem;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 6px;
  transition: color 0.15s;
}
.btn-cerrar:hover { color: var(--text, #fff); }

/* ── Filtros ── */
.modal-body  { display: flex; flex-direction: column; gap: 1.1rem; }
.filtro-group { display: flex; flex-direction: column; gap: 0.4rem; }
.filtro-row  { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.filtro-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--muted, #888);
}
.filtro-input {
  background: rgba(255,255,255,0.05);
  border: 1px solid var(--border, rgba(255,255,255,0.1));
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  color: var(--text, #fff);
  font-size: 0.85rem;
  outline: none;
  transition: border-color 0.15s;
  width: 100%;
  box-sizing: border-box;
}
.filtro-input:focus { border-color: #4ade80; }
.filtro-input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1); }

/* Radio buttons */
.radio-group { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.radio-item  {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
  padding: 0.35rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--border, rgba(255,255,255,0.1));
  transition: all 0.15s;
  font-size: 0.8rem;
}
.radio-item:has(input:checked) {
  border-color: #4ade80;
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
}
.radio-item input[type="radio"] { display: none; }
.radio-text { color: var(--text, #fff); font-size: 0.8rem; }
.radio-item:has(input:checked) .radio-text { color: #4ade80; }

/* URL preview */
.url-preview {
  background: rgba(0,0,0,0.3);
  border: 1px solid var(--border, rgba(255,255,255,0.08));
  border-radius: 8px;
  padding: 0.6rem 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.url-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--muted, #888);
  white-space: nowrap;
}
.url-text {
  font-family: var(--font-mono, monospace);
  font-size: 0.72rem;
  color: #93c5fd;
  word-break: break-all;
}

/* ── Footer ── */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
.btn-cancelar {
  padding: 0.5rem 1.2rem;
  border-radius: 8px;
  border: 1px solid var(--border, rgba(255,255,255,0.1));
  background: transparent;
  color: var(--muted, #888);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-cancelar:hover { color: var(--text, #fff); }

.btn-descargar {
  padding: 0.5rem 1.4rem;
  border-radius: 8px;
  border: none;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #000;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.15s;
}
.btn-descargar:hover    { opacity: 0.88; }
.btn-descargar:disabled { opacity: 0.45; cursor: not-allowed; }

/* Error */
.error-msg {
  margin-top: 0.75rem;
  padding: 0.6rem 0.85rem;
  border-radius: 8px;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #f87171;
  font-size: 0.82rem;
}
</style>