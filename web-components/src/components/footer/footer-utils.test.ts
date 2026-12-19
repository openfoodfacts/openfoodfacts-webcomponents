import { describe, expect, it, vi } from "vitest"
import { DEFAULT_FOOTER_BASE_URL } from "./footer-defaults"
import {
  jsonAttributeConverter,
  sanitizeHref,
  trueByDefaultBooleanAttributeConverter,
} from "./footer-utils"
import { isFooterLinks } from "./footer-validators"

describe("sanitizeHref", () => {
  it.each([
    ["https://example.org/page", "https://example.org/page"],
    ["http://example.org/page", "http://example.org/page"],
    ["mailto:hello@example.org", "mailto:hello@example.org"],
    ["/about", `${DEFAULT_FOOTER_BASE_URL}about`],
  ])("allows safe href %s", (href, expected) => {
    expect(sanitizeHref(href)).toBe(expected)
  })

  it.each(["javascript:alert(1)", "data:text/html,unsafe", "//example.org/page"])(
    "rejects unsafe href %s",
    (href) => {
      expect(sanitizeHref(href)).toBeUndefined()
    }
  )
})

describe("jsonAttributeConverter", () => {
  const fallback = [{ label: "Default", href: "/" }]
  const converter = jsonAttributeConverter("legal-links", fallback, isFooterLinks)

  it.each(["{", "{}", '[{"label":"Legal"}]'])(
    "warns and uses the fallback for the invalid value %s",
    (value) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

      expect(converter.fromAttribute(value)).toBe(fallback)
      expect(warn).toHaveBeenCalledWith(
        'off-footer: invalid "legal-links" attribute, using the default value.'
      )
    }
  )

  it("uses the fallback without warning when the attribute is missing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    expect(converter.fromAttribute(null)).toBe(fallback)
    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    "[]",
    '[{"label":"","href":""}]',
    '[{"label":"A","href":"/a","external":false,"message":"slack","type":"donation","extra":1}]',
  ])("returns the valid value %s unchanged and without warning", (value) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    expect(converter.fromAttribute(value)).toEqual(JSON.parse(value))
    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    ["external", "yes"],
    ["message", "unknown"],
    ["type", "unknown"],
  ])("rejects an invalid optional %s field", (field, fieldValue) => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const value = JSON.stringify([{ label: "A", href: "/a", [field]: fieldValue }])

    expect(converter.fromAttribute(value)).toBe(fallback)
  })
})

describe("trueByDefaultBooleanAttributeConverter", () => {
  it("only disables the feature for the false string", () => {
    expect(trueByDefaultBooleanAttributeConverter.fromAttribute(null)).toBe(true)
    expect(trueByDefaultBooleanAttributeConverter.fromAttribute("")).toBe(true)
    expect(trueByDefaultBooleanAttributeConverter.fromAttribute("false")).toBe(false)
  })
})
