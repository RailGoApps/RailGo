import { createI18n } from 'vue-i18n'
import zhHans from './zh-Hans.json'
import zhHant from './zh-Hant.json'
import en from './en.json'
import ja from './ja.json'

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
  return normalizeLocale(uni.getSystemInfoSync().language)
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
