import { configureLocalization } from "@lit/localize"
import { sourceLocale, targetLocales } from "./generated/locale-codes"
import { languageCode } from "../signals/app"

/**
 * Configure the localization, it will load the locale files and set the source and target locales
 */
export const { getLocale, setLocale } = configureLocalization({
  sourceLocale,
  targetLocales,
  loadLocale: (locale: string) => import(`./generated/locales/${locale}.ts`),
})

export const setLanguageCode = (newLanguageCode: string) => {
  // Untranslated languages (e.g. "ab") use the source-locale UI; data requests keep the requested code.
  const isTranslated = (targetLocales as readonly string[]).includes(newLanguageCode)
  let code = newLanguageCode || sourceLocale
  if (!isTranslated) {
    console.warn(`No translation for language code "${newLanguageCode}", using "${sourceLocale}"`)
    // Components pass the code to Intl and into URLs, so it must be a valid locale tag.
    try {
      Intl.getCanonicalLocales(code)
    } catch {
      code = sourceLocale
    }
  }
  setLocale(isTranslated ? code : sourceLocale)
  languageCode.set(code)
}
