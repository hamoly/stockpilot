const wholeDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dollarsAndCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const wholeNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export const formatDollars = (amount) => wholeDollars.format(amount)
export const formatPrice = (amount) => dollarsAndCents.format(amount)
export const formatNumber = (number) => wholeNumber.format(number)
export const formatUnits = (units) => `${formatNumber(units)} ${units === 1 ? 'unit' : 'units'}`
export const formatRate = (unitsPerDay) => `${unitsPerDay.toFixed(1)} a day`

export function formatDaysLeft(product) {
  if (product.inStock === 0) return 'Out of stock'
  if (!Number.isFinite(product.daysLeft)) return 'Not selling'
  return `${formatNumber(product.daysLeft)} days left`
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

export const formatDate = (date) => shortDate.format(date)
