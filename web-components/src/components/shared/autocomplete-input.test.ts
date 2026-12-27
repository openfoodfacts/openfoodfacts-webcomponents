import { beforeAll, describe, expect, it, vi } from "vitest"
import { elementUpdated, fixture } from "@open-wc/testing/pure"
import { html } from "lit"
import type { AutocompleteInputSubmitEvent, AutocompleteSuggestion } from "../../types"
import type { AutocompleteInput } from "./autocomplete-input"

beforeAll(async () => {
  await import("./autocomplete-input")
})

const openSuggestions = async (suggestions: AutocompleteSuggestion[]) => {
  const element = await fixture<AutocompleteInput>(html`<autocomplete-input></autocomplete-input>`)
  element.suggestions = suggestions
  await elementUpdated(element)

  element.shadowRoot.querySelector("input").dispatchEvent(new Event("focus"))
  await elementUpdated(element)

  const items = element.shadowRoot!.querySelectorAll<HTMLElement>(".autocomplete-item")
  return Array.from<HTMLElement>(items).map((item) => item.textContent?.trim())
}

describe("autocomplete-input", () => {
  it("shows the count in parentheses when a suggestion has one", async () => {
    const items = await openSuggestions([
      { value: "is_original", count: 12 },
      { value: "is-original", count: 0 },
      { value: "origine" },
    ])

    expect(items).toEqual(["is_original (12)", "is-original (0)", "origine"])
  })

  it("dispatches input-submit on Enter when there are no suggestions", async () => {
    const element = await fixture<AutocompleteInput>(
      html`<autocomplete-input></autocomplete-input>`
    )
    const onSubmit = vi.fn<(e: AutocompleteInputSubmitEvent) => void>()
    element.addEventListener("input-submit", onSubmit as EventListener)

    const input = element.shadowRoot!.querySelector("input")!
    input.value = "greenskin"
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
    await elementUpdated(element)

    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        composed: true,
        cancelable: true,
      })
    )
    await elementUpdated(element)

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0][0].detail).toEqual({ value: "greenskin" })
  })

  it("closes dropdown, matches exact suggestion, and dispatches input-submit on Enter with no highlight", async () => {
    const element = await fixture<AutocompleteInput>(
      html`<autocomplete-input></autocomplete-input>`
    )
    element.suggestions = [{ value: "variety" }, { value: "origin" }]
    await elementUpdated(element)

    const onSelect = vi.fn()
    const onSubmit = vi.fn<(e: AutocompleteInputSubmitEvent) => void>()
    element.addEventListener("suggestion-select", onSelect)
    element.addEventListener("input-submit", onSubmit as EventListener)

    const input = element.shadowRoot!.querySelector("input")!
    input.dispatchEvent(new Event("focus"))
    input.value = "variety"
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
    await elementUpdated(element)

    expect(element.shadowRoot!.querySelector(".autocomplete-list")).not.toBeNull()

    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        composed: true,
        cancelable: true,
      })
    )
    await elementUpdated(element)

    expect(element.shadowRoot!.querySelector(".autocomplete-list")).toBeNull()
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0][0].detail.value).toBe("variety")
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0][0].detail).toEqual({ value: "variety" })
  })

  it("selects highlighted suggestion on Enter without dispatching input-submit and resets highlight", async () => {
    const element = await fixture<AutocompleteInput>(
      html`<autocomplete-input></autocomplete-input>`
    )
    element.suggestions = [{ value: "variety" }, { value: "origin" }]
    await elementUpdated(element)

    const onSelect = vi.fn()
    const onSubmit = vi.fn()
    element.addEventListener("suggestion-select", onSelect)
    element.addEventListener("input-submit", onSubmit)

    const input = element.shadowRoot!.querySelector("input")!
    input.dispatchEvent(new Event("focus"))
    await elementUpdated(element)

    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        composed: true,
        cancelable: true,
      })
    )
    await elementUpdated(element)
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        composed: true,
        cancelable: true,
      })
    )
    await elementUpdated(element)

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0][0].detail.value).toBe("variety")
    expect(onSubmit).not.toHaveBeenCalled()

    // Opening dropdown again and pressing Enter submits (highlightedIndex was reset to -1)
    input.dispatchEvent(new Event("focus"))
    await elementUpdated(element)
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        composed: true,
        cancelable: true,
      })
    )
    await elementUpdated(element)

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("does not dispatch input-submit on Enter during IME composition or key repeat", async () => {
    const element = await fixture<AutocompleteInput>(
      html`<autocomplete-input></autocomplete-input>`
    )
    const onSubmit = vi.fn()
    element.addEventListener("input-submit", onSubmit)

    const input = element.shadowRoot!.querySelector("input")!
    input.value = "test"
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
    await elementUpdated(element)

    const composingEvent = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      composed: true,
      cancelable: true,
    })
    Object.defineProperty(composingEvent, "isComposing", { value: true })
    input.dispatchEvent(composingEvent)

    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        repeat: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      })
    )
    await elementUpdated(element)

    expect(onSubmit).not.toHaveBeenCalled()
  })
})
