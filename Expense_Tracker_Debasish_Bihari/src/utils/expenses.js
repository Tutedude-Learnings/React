export const CATEGORIES = ['Food & drink', 'Transport', 'Shopping', 'Bills', 'Health', 'Other']

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const rupeeFormatter = new Intl.NumberFormat('en-IN')
const lastSafeAmount = BigInt(Number.MAX_SAFE_INTEGER)

export function formatCurrency(amount) {
  const paise = BigInt(amount)
  const magnitude = paise < 0n ? -paise : paise
  const rupees = rupeeFormatter.format(magnitude / 100n)
  const fraction = String(magnitude % 100n).padStart(2, '0')
  return `${paise < 0n ? '-' : ''}₹${rupees}.${fraction}`
}

export function formatExpenseDate(date) {
  return isExpenseDate(date) ? dateFormatter.format(new Date(`${date}T00:00:00Z`)) : ''
}

export function getLocalDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${String(date.getFullYear()).padStart(4, '0')}-${month}-${day}`
}

export function isExpenseDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000')) {
    return false
  }
  const parsed = new Date(`${date}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
}

export function parseExpenseAmount(value) {
  const entered = value.trim()
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(entered)) return null

  const [rupees, fraction = ''] = entered.split('.')
  const amount = Number(rupees + fraction.padEnd(2, '0'))
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null
}

export function formatAmountInput(amount) {
  const digits = String(amount).padStart(3, '0')
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`
}

const compareNewest = (first, second) => second.date.localeCompare(first.date)
const comparators = {
  newest: compareNewest,
  oldest: (first, second) => compareNewest(second, first),
  'amount-desc': (first, second) => second.amount - first.amount || compareNewest(first, second),
  'amount-asc': (first, second) => first.amount - second.amount || compareNewest(first, second),
  category: (first, second) => first.category.localeCompare(second.category, 'en-IN') || compareNewest(first, second),
}

export function selectExpenses(records, {
  query = '',
  category = 'all',
  startDate = '',
  endDate = '',
  sort = 'newest',
} = {}) {
  const keyword = query.trim().toLowerCase()
  return records.filter(record => (
    (category === 'all' || record.category === category) &&
    (!startDate || record.date >= startDate) &&
    (!endDate || record.date <= endDate) &&
    `${record.title} ${record.category}`.toLowerCase().includes(keyword)
  )).sort(Object.hasOwn(comparators, sort) ? comparators[sort] : compareNewest)
}

function asSafeAmount(amount) {
  return amount <= lastSafeAmount ? Number(amount) : amount
}

export function summarizeExpenses(records, today = getLocalDate()) {
  const currentMonth = today.slice(0, 7)
  let totalAmount = 0n
  let monthAmount = 0n
  let markedCount = 0

  for (const record of records) {
    const amount = BigInt(record.amount)
    totalAmount += amount
    if (record.date.slice(0, 7) === currentMonth) monthAmount += amount
    if (record.marked) markedCount += 1
  }

  return {
    totalAmount: asSafeAmount(totalAmount),
    monthAmount: asSafeAmount(monthAmount),
    markedCount,
  }
}

export function makeSampleExpenses(now = new Date()) {
  const year = now.getFullYear()
  const month = now.getMonth()
  const day = now.getDate()
  const samples = [
    ['Groceries', 124850, 'Food & drink', 0, false],
    ['Metro pass', 60000, 'Transport', 1, false],
    ['Internet plan', 79900, 'Bills', 2, true],
    ['Coffee with friends', 32000, 'Food & drink', 3, false],
    ['Bookshop', 89500, 'Shopping', 4, false],
    ['Pharmacy', 46000, 'Health', null, false],
  ]

  return samples.map(([title, amount, category, daysAgo, marked], index) => ({
    id: `sample-${index + 1}`,
    title,
    amount,
    category,
    date: getLocalDate(daysAgo === null
      ? new Date(year, month - 1, 27)
      : new Date(year, month, Math.max(1, day - daysAgo))),
    marked,
  }))
}
