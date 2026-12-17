import { createI18n } from 'vue-i18n'
import zhHans from './zh-Hans.json'
import zhHant from './zh-Hant.json'
import en from './en.json'
import ja from './ja.json'

// Uni-app 会把 vue-i18n 强制别名到 DCloud 自带的裁剪版 runtime（不编译 {name} 占位符、
// 不处理英文复数）；旧版 legacy mixin 又会在每个组件上把 $t 指向 i18n.global.t，
// 所以直接包一层 i18n.global.t 补齐插值与复数选择
export function enhanceI18n() {
  const target = i18n.global
  const rawT = target && target.t
  if (typeof rawT !== 'function' || rawT.__rgEnhanced) return

  const enhanced = function (key, ...args) {
    let message = rawT.apply(this, [key, ...args])
    if (typeof message !== 'string') return message

    const named = args.find((arg) => arg && typeof arg === 'object' && !Array.isArray(arg)) || {}

    if (message.includes('|')) {
      const pluralArg = args.find((arg) => typeof arg === 'number')
      const count = typeof named.count === 'number' ? named.count : pluralArg
      if (typeof count === 'number') {
        const forms = message.split('|').map((part) => part.trim())
        if (forms.length === 2) {
          message = count === 1 ? forms[0] : forms[1]
        } else if (forms.length >= 3) {
          message = count === 0 ? forms[0] : count === 1 ? forms[1] : forms[forms.length - 1]
        }
      }
    }

    if (message.includes('{')) {
      message = message.replace(/\{(\w+)\}/g, (match, name) => {
        const value = named[name]
        return value === undefined || value === null ? '' : String(value)
      })
    }
    return message
  }

  enhanced.__rgEnhanced = true
  target.t = enhanced
}

export const languages = [
  { value: 'auto', label: '' },
  { value: 'zh-Hans', label: '简体中文' },
  { value: 'zh-Hant', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' }
]

export function normalizeLocale(locale) {
  const language = (locale || '').replace(/_/g, '-').toLowerCase()
  if (/^zh-(hant|tw|hk|mo)(-|$)/.test(language)) return 'zh-Hant'
  if (/^zh(-|$)/.test(language)) return 'zh-Hans'
  if (/^ja(-|$)/.test(language)) return 'ja'
  if (/^en(-|$)/.test(language)) return 'en'
  return 'zh-Hans'
}

export function getLanguagePreference() {
  const value = uni.getStorageSync('appLanguage')
  return languages.some(language => language.value === value) ? value : 'auto'
}

function systemLocale() {
  const info = uni.getSystemInfoSync()
  // #ifdef APP-HARMONY
  // 鸿蒙的 language 是应用首选语言，会被 uni.setLocale 改写。
  return normalizeLocale(info.osLanguage)
  // #endif
  // #ifndef APP-HARMONY
  return normalizeLocale(info.language)
  // #endif
}

const preference = getLanguagePreference()
export const i18n = createI18n({
  legacy: true,
  flatJson: true,
  locale: preference === 'auto' ? systemLocale() : preference,
  fallbackLocale: 'zh-Hans',
  messages: { 'zh-Hans': zhHans, 'zh-Hant': zhHant, en, ja }
})

export function setLanguage(value) {
  if (!languages.some(language => language.value === value)) return
  uni.setStorageSync('appLanguage', value)
  const locale = value === 'auto' ? systemLocale() : value
  i18n.global.locale = locale
  uni.setLocale(locale)
}

uni.onLocaleChange((res) => {
  i18n.global.locale = normalizeLocale(typeof res === 'string' ? res : res?.locale)
})

export function syncLanguage() {
  const value = getLanguagePreference()
  const locale = value === 'auto' ? systemLocale() : value
  i18n.global.locale = locale
  if (uni.getLocale() !== locale) uni.setLocale(locale)
}
