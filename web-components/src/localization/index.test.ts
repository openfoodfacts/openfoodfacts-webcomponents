import { describe, it, expect, vi, afterEach } from "vitest"
import { getLocale, setLanguageCode } from "./index"
import { languageCode } from "../signals/app"

describe("setLanguageCode", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("falls back to the source locale for a language without a translation", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    expect(() => setLanguageCode("ab")).not.toThrow()

    await vi.waitFor(() => expect(getLocale()).toBe("en"))
    expect(languageCode.get()).toBe("ab")
    expect(warn).toHaveBeenCalledOnce()
  })

  it("falls back to the source locale for a code that is not a locale tag", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})

    setLanguageCode("pt_BR")

    await vi.waitFor(() => expect(getLocale()).toBe("en"))
    expect(languageCode.get()).toBe("en")
  })

  it("falls back to the source locale when the code is missing", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})

    setLanguageCode(undefined as unknown as string)

    await vi.waitFor(() => expect(getLocale()).toBe("en"))
    expect(languageCode.get()).toBe("en")
  })

  it("uses the translation when the language has one", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    setLanguageCode("fr")

    await vi.waitFor(() => expect(getLocale()).toBe("fr"))
    expect(languageCode.get()).toBe("fr")
    expect(warn).not.toHaveBeenCalled()
  })
})
