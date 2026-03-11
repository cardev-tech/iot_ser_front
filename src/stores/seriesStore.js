import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

export const useSeriesStore = defineStore('series', () => {
  // ── State ───────────────────────────────────────────────
  const taylor = ref([]) // DataPoint[]
  const trig = ref([])
  const inv = ref([])

  const sseConnected = ref(false)
  let eventSource = null

  // ── Getters ─────────────────────────────────────────────
  const countTaylor = computed(() => taylor.value.length)
  const countTrig = computed(() => trig.value.length)
  const countInv = computed(() => inv.value.length)

  // ── Actions ─────────────────────────────────────────────

  /** Carga histórico al iniciar */
  async function cargarHistorico() {
    const [r1, r2, r3] = await Promise.all([
      axios.get('/api/series/taylor'),
      axios.get('/api/series/trig'),
      axios.get('/api/series/inv'),
    ])
    taylor.value = r1.data
    trig.value = r2.data
    inv.value = r3.data
  }

  /** Conectar SSE para tiempo real */
  function conectarSSE() {
    if (eventSource) return
    eventSource = new EventSource('/api/series/stream')

    eventSource.addEventListener('ping', () => {
      sseConnected.value = true
    })

    eventSource.addEventListener('nuevo-dato', (e) => {
      const dp = JSON.parse(e.data)
      switch (dp.serie) {
        case 'taylor':
          taylor.value.push(dp)
          break
        case 'trig':
          trig.value.push(dp)
          break
        case 'inv':
          inv.value.push(dp)
          break
      }
    })

    eventSource.onerror = () => {
      sseConnected.value = false
    }
  }

  function desconectarSSE() {
    if (eventSource) {
      eventSource.close()
      eventSource = null
    }
    sseConnected.value = false
  }

  function limpiarDatos() {
    taylor.value = []
    trig.value = []
    inv.value = []
  }

  return {
    taylor,
    trig,
    inv,
    sseConnected,
    countTaylor,
    countTrig,
    countInv,
    cargarHistorico,
    conectarSSE,
    desconectarSSE,
    limpiarDatos,
  }
})
