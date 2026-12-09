import type { FooterBrand, FooterLink, FooterLinkGroup, FooterSocialLink } from "./footer-types"

// Runtime checks for JSON attribute values. Keep them in sync with footer-types.ts.

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const isString = (value: unknown): value is string => typeof value === "string"

const isOptionalOneOf = (value: unknown, allowed: readonly unknown[]): boolean =>
  value === undefined || allowed.includes(value)

const isArrayOf = <T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] =>
  Array.isArray(value) && value.every(isItem)

export const isFooterBrand = (value: unknown): value is FooterBrand =>
  isObject(value) && isString(value.name) && isString(value.logo) && isString(value.description)

const isFooterLink = (value: unknown): value is FooterLink =>
  isObject(value) &&
  isString(value.label) &&
  isString(value.href) &&
  isOptionalOneOf(value.external, [true, false]) &&
  isOptionalOneOf(value.message, ["code-of-conduct", "slack"]) &&
  isOptionalOneOf(value.type, ["donation"])

const isFooterSocialLink = (value: unknown): value is FooterSocialLink =>
  isObject(value) && isString(value.icon) && isFooterLink(value)

const isFooterLinkGroup = (value: unknown): value is FooterLinkGroup =>
  isObject(value) &&
  isString(value.label) &&
  isArrayOf(value.links, isFooterLink) &&
  isOptionalOneOf(value.layout, ["community", "buttons"])

export const isFooterLinks = (value: unknown): value is FooterLink[] =>
  isArrayOf(value, isFooterLink)

export const isFooterSocialLinks = (value: unknown): value is FooterSocialLink[] =>
  isArrayOf(value, isFooterSocialLink)

export const isFooterLinkGroups = (value: unknown): value is FooterLinkGroup[] =>
  isArrayOf(value, isFooterLinkGroup)
