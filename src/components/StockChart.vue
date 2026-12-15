<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createScale, drawStockChart, nearestPointIndex } from '@/utils/drawStockChart'
import { dateFromDaysAgo } from '@/utils/chartSeries'
import { formatDate } from '@/utils/format'

const props = defineProps({
  // Each point: { daysAgo, span, value }, oldest first
  points: { type: Array, required: true },
  kind: { type: String, default: 'line' },
  label: { type: String, required: true },
  formatTick: { type: Function, required: true },
  formatReading: { type: Function, required: true },
  showStockouts: { type: Boolean, default: false },
  reorderPoint: { type: Number, default: 0 },
  // { inStock, daysLeft }, or null when there is nothing to forecast
  forecast: { type: Object, default: null },
  futureDays: { type: Number, default: 0 },
})

const canvas = ref(null)
const size = ref({ width: 0, height: 0 })
// The point being read, or null for the latest one.
const chosenIndex = ref(null)
let resizeObserver

const lastIndex = computed(() => props.points.length - 1)
const activeIndex = computed(() => Math.min(chosenIndex.value ?? lastIndex.value, lastIndex.value))

const scale = computed(() =>
  createScale({
    ...size.value,
    points: props.points,
    futureDays: props.futureDays,
    largest: Math.max(props.reorderPoint, ...props.points.map((point) => point.value)),
  }),
)

const reading = computed(() => {
  const point = props.points[activeIndex.value]
  const date = formatDate(dateFromDaysAgo(point.daysAgo))
  const period = point.span > 1 ? `${point.span} days to ${date}` : date
  return `${period}: ${props.formatReading(point.value)}`
})

function draw() {
  const { width, height } = size.value
  if (width === 0) return

  // Draw at the screen's real resolution so that lines stay sharp on phones.
  const pixelRatio = window.devicePixelRatio || 1
  canvas.value.width = Math.round(width * pixelRatio)
  canvas.value.height = Math.round(height * pixelRatio)

  const context = canvas.value.getContext('2d')
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

  drawStockChart(context, {
    width,
    height,
    points: props.points,
    kind: props.kind,
    scale: scale.value,
    activeIndex: activeIndex.value,
    showStockouts: props.showStockouts,
    reorderPoint: props.reorderPoint,
    forecast: props.forecast,
    formatValue: props.formatTick,
    formatDate: (daysAgo) => formatDate(dateFromDaysAgo(daysAgo)),
  })
}

function readAtPointer(event) {
  const left = canvas.value.getBoundingClientRect().left
  chosenIndex.value = nearestPointIndex(props.points, scale.value, event.clientX - left)
}

function moveReading(step) {
  chosenIndex.value = Math.min(lastIndex.value, Math.max(0, activeIndex.value + step))
}

function showLatest() {
  chosenIndex.value = null
}

onMounted(() => {
  resizeObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    size.value = { width, height }
  })
  resizeObserver.observe(canvas.value)

  // Canvas text doesn't wait for web fonts, so draw again once they have loaded.
  document.fonts?.ready.then(() => {
    if (canvas.value) draw()
  })
})

onBeforeUnmount(() => resizeObserver.disconnect())

// New data starts again at the latest point.
watch(() => props.points, showLatest)

// Redraw whenever anything that affects the picture changes.
watch([scale, activeIndex, () => props.kind], draw, { flush: 'post' })
</script>

<template>
  <figure class="stock-chart">
    <canvas
      ref="canvas"
      class="stock-chart__canvas"
      role="img"
      tabindex="0"
      :aria-label="`${label}. Use the left and right arrow keys to read values.`"
      @pointermove="readAtPointer"
      @pointerdown="readAtPointer"
      @pointerleave="showLatest"
      @keydown.left.prevent="moveReading(-1)"
      @keydown.right.prevent="moveReading(1)"
    />
    <figcaption
      class="stock-chart__reading"
      aria-live="polite"
    >
      {{ reading }}
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;

.stock-chart {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;

  &__canvas {
    display: block;
    width: 100%;
    height: 18rem;
    touch-action: pan-y;
    cursor: crosshair;

    @include from('tablet') {
      height: 26rem;
    }
  }

  &__reading {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
}
</style>
