// Draws a chart with the HTML5 Canvas 2D API. The caller owns the <canvas>, its size and
// the data. This file only turns them into pixels.

const COLORS = {
  ink: '#14203a',
  steel: '#55637a',
  line: '#c9d1dc',
  floor: '#edf0f4',
  paper: '#ffffff',
  blue: '#17479e',
  tint: '#dce6f7',
}

const FONT = "'Barlow', 'Segoe UI', sans-serif"
const PADDING = { top: 20, right: 10, bottom: 34, left: 66 }
const TICK_COUNT = 4

// Rounds the top of the scale up to a friendly number: 1, 2, 2.5 or 5 times a power of ten.
export function niceStep(largest, tickCount = TICK_COUNT) {
  if (largest <= 0) return 1
  const rough = largest / tickCount
  const power = 10 ** Math.floor(Math.log10(rough))
  const multiple = [1, 2, 2.5, 5, 10].find((candidate) => candidate * power >= rough)
  return multiple * power
}

// Converts between data (days ago, values) and pixels.
export function createScale({ width, height, points, futureDays = 0, largest }) {
  const firstDay = points[0].daysAgo + points[0].span - 1
  const plotWidth = width - PADDING.left - PADDING.right
  const plotHeight = height - PADDING.top - PADDING.bottom
  const step = niceStep(largest)
  const tickCount = Math.max(1, Math.ceil(largest / step))
  const top = step * tickCount

  return {
    left: PADDING.left,
    right: width - PADDING.right,
    top: PADDING.top,
    bottom: height - PADDING.bottom,
    ticks: Array.from({ length: tickCount + 1 }, (_, index) => index * step),
    x: (daysAgo) => PADDING.left + (plotWidth * (firstDay - daysAgo)) / (firstDay + futureDays),
    y: (value) => PADDING.top + plotHeight * (1 - value / top),
  }
}

// The point nearest to a horizontal position, for the pointer. A point that covers
// several days is judged by its middle.
export function nearestPointIndex(points, scale, pixelX) {
  const distanceTo = (point) =>
    Math.abs(scale.x(point.daysAgo + (point.span - 1) / 2) - pixelX)

  return points.reduce(
    (nearest, point, index) =>
      distanceTo(point) < distanceTo(points[nearest]) ? index : nearest,
    0,
  )
}

function drawGrid(context, scale, formatValue) {
  context.textAlign = 'right'
  context.textBaseline = 'middle'

  scale.ticks.forEach((tick) => {
    const y = Math.round(scale.y(tick)) + 0.5
    context.strokeStyle = tick === 0 ? COLORS.ink : COLORS.line
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(scale.left, y)
    context.lineTo(scale.right, y)
    context.stroke()

    context.fillStyle = COLORS.steel
    context.fillText(formatValue(tick), scale.left - 10, y)
  })
}

// Shades every stretch of days on which the shelf was empty.
function drawStockouts(context, scale, points) {
  context.fillStyle = COLORS.floor
  points.forEach((point, index) => {
    if (point.value > 0 || index === 0) return
    const start = scale.x(points[index - 1].daysAgo)
    context.fillRect(start, scale.top, scale.x(point.daysAgo) - start + 0.5, scale.bottom - scale.top)
  })
}

function drawLine(context, scale, points) {
  context.beginPath()
  points.forEach((point, index) => {
    const method = index === 0 ? 'moveTo' : 'lineTo'
    context[method](scale.x(point.daysAgo), scale.y(point.value))
  })
  context.strokeStyle = COLORS.blue
  context.lineWidth = 3
  context.lineJoin = 'round'
  context.stroke()

  // Close the same path along the bottom to fill the area under the line.
  context.lineTo(scale.x(points.at(-1).daysAgo), scale.bottom)
  context.lineTo(scale.x(points[0].daysAgo), scale.bottom)
  context.closePath()
  context.globalCompositeOperation = 'destination-over'
  context.fillStyle = COLORS.tint
  context.fill()
  context.globalCompositeOperation = 'source-over'
}

function barBounds(scale, point) {
  const start = Math.max(scale.left, scale.x(point.daysAgo + point.span - 0.5))
  const end = Math.min(scale.right, scale.x(point.daysAgo - 0.5))
  const gap = Math.min(4, (end - start) * 0.2)
  return { x: start + gap / 2, width: Math.max(1, end - start - gap) }
}

function drawBars(context, scale, points, activeIndex) {
  points.forEach((point, index) => {
    const { x, width } = barBounds(scale, point)
    const y = scale.y(point.value)
    context.fillStyle = index === activeIndex ? COLORS.ink : COLORS.blue
    context.fillRect(x, y, width, scale.bottom - y)
  })
}

function drawReorderPoint(context, scale, reorderPoint) {
  const y = scale.y(reorderPoint)
  context.strokeStyle = COLORS.ink
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(scale.left, y)
  context.lineTo(scale.right, y)
  context.stroke()

  context.font = `600 15px ${FONT}`
  context.textAlign = 'right'
  context.textBaseline = 'bottom'

  // A pale edge keeps the label readable where it crosses the stock line.
  const label = `Reorder at ${reorderPoint}`
  context.strokeStyle = COLORS.paper
  context.lineWidth = 5
  context.lineJoin = 'round'
  context.strokeText(label, scale.right, y - 5)
  context.fillStyle = COLORS.ink
  context.fillText(label, scale.right, y - 5)
}

// A dotted line from today's stock down to the day it runs out.
function drawForecast(context, scale, { inStock, daysLeft }) {
  context.save()
  context.beginPath()
  context.rect(scale.left, scale.top, scale.right - scale.left, scale.bottom - scale.top)
  context.clip()
  context.strokeStyle = COLORS.blue
  context.lineWidth = 3
  context.lineCap = 'round'
  context.setLineDash([2, 8])
  context.beginPath()
  context.moveTo(scale.x(0), scale.y(inStock))
  context.lineTo(scale.x(-daysLeft), scale.y(0))
  context.stroke()
  context.restore()
}

function drawDates(context, scale, points, formatDate) {
  context.font = `15px ${FONT}`
  context.textBaseline = 'alphabetic'
  context.fillStyle = COLORS.steel
  const y = scale.bottom + 22

  const oldest = points[0].daysAgo + points[0].span - 1
  const wide = scale.right - scale.left > 520
  const steps = wide ? [1, 0.75, 0.5, 0.25] : [1, 0.5]

  steps.forEach((share) => {
    const daysAgo = Math.round(oldest * share)
    context.textAlign = share === 1 ? 'left' : 'center'
    context.fillText(formatDate(daysAgo), scale.x(daysAgo), y)
  })

  context.font = `600 15px ${FONT}`
  context.fillStyle = COLORS.ink
  context.textAlign = scale.right - scale.x(0) < 24 ? 'right' : 'center'
  context.fillText('Today', Math.min(scale.x(0), scale.right), y)
}

function drawActivePoint(context, scale, point) {
  const x = scale.x(point.daysAgo)
  context.strokeStyle = COLORS.steel
  context.lineWidth = 1
  context.beginPath()
  context.moveTo(x, scale.top)
  context.lineTo(x, scale.bottom)
  context.stroke()

  context.beginPath()
  context.arc(x, scale.y(point.value), 6, 0, Math.PI * 2)
  context.fillStyle = COLORS.blue
  context.fill()
  context.lineWidth = 2
  context.strokeStyle = COLORS.paper
  context.stroke()
}

export function drawStockChart(context, options) {
  const { width, height, points, kind, scale, activeIndex, reorderPoint, forecast } = options

  context.clearRect(0, 0, width, height)
  context.font = `15px ${FONT}`

  if (options.showStockouts) drawStockouts(context, scale, points)
  drawGrid(context, scale, options.formatValue)

  if (kind === 'bars') drawBars(context, scale, points, activeIndex)
  else drawLine(context, scale, points)

  if (forecast) drawForecast(context, scale, forecast)
  if (reorderPoint) drawReorderPoint(context, scale, reorderPoint)
  drawDates(context, scale, points, options.formatDate)
  if (kind === 'line') drawActivePoint(context, scale, points[activeIndex])
}
