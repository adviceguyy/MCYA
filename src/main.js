import { prepareWithSegments, layoutWithLines } from '@chenglou/pretext'
import {
  ArrowRight,
  CalendarDays,
  Cross,
  Facebook,
  HandHeart,
  Heart,
  Image,
  Instagram,
  Leaf,
  Mail,
  MapPin,
  Mountain,
  Music2,
  Phone,
  Send,
  Sprout,
  Star,
  UsersRound,
  Youtube,
  createIcons,
} from 'lucide'
import './styles.css'

createIcons({
  icons: {
    ArrowRight,
    CalendarDays,
    Cross,
    Facebook,
    HandHeart,
    Heart,
    Image,
    Instagram,
    Leaf,
    Mail,
    MapPin,
    Mountain,
    Music2,
    Phone,
    Send,
    Sprout,
    Star,
    UsersRound,
    Youtube,
  },
})

const preparedCache = new Map()

function fontFor(element) {
  const style = getComputedStyle(element)
  return [
    style.fontStyle,
    style.fontVariant,
    style.fontWeight,
    style.fontSize,
    style.fontFamily,
  ].join(' ')
}

function numberFromPx(value, fallback) {
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function preparedText(text, font, letterSpacing) {
  const key = `${font}|${letterSpacing}|${text}`
  if (!preparedCache.has(key)) {
    preparedCache.set(
      key,
      prepareWithSegments(text, font, { letterSpacing, whiteSpace: 'normal' }),
    )
  }
  return preparedCache.get(key)
}

function renderPretextBlock(element) {
  const source =
    element.dataset.sourceText || element.textContent.replace(/\s+/g, ' ').trim()
  if (!source || element.clientWidth <= 0) return

  element.dataset.sourceText = source

  const style = getComputedStyle(element)
  const lineHeight = numberFromPx(style.lineHeight, numberFromPx(style.fontSize, 16) * 1.25)
  const letterSpacing = numberFromPx(style.letterSpacing, 0)
  const maxLines = Number.parseInt(element.dataset.maxLines || '0', 10)
  const prepared = preparedText(source, fontFor(element), letterSpacing)
  const measured = layoutWithLines(prepared, Math.floor(element.clientWidth), lineHeight)
  const lines = maxLines > 0 ? measured.lines.slice(0, maxLines) : measured.lines

  if (maxLines > 0 && measured.lines.length > maxLines && lines.length > 0) {
    const last = lines[lines.length - 1]
    const limit = Math.max(12, Math.floor(last.text.length * 0.78))
    last.text = `${last.text.slice(0, limit).trimEnd()}...`
  }

  element.style.setProperty('--pretext-lines', String(lines.length))
  element.innerHTML = lines
    .map((line) => `<span class="pretext-line">${escapeHtml(line.text)}</span>`)
    .join('')
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

const flowTextBlocks = [...document.querySelectorAll('.flow-text')]

const resizeObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    renderPretextBlock(entry.target)
  }
})

async function bootPretextLayout() {
  if ('fonts' in document) {
    await document.fonts.ready
  }

  flowTextBlocks.forEach((element) => {
    renderPretextBlock(element)
    resizeObserver.observe(element)
  })
}

bootPretextLayout()

document.querySelector('.subscribe')?.addEventListener('submit', (event) => {
  event.preventDefault()
  event.currentTarget.reset()
})
