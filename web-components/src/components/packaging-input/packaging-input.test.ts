import { describe, expect, it, vi } from "vitest"
import { fixture, elementUpdated } from "@open-wc/testing/pure"
import { html } from "lit"
import { PackagingInput, type PackagingChangeEvent } from "./packaging-input"
import type { AutocompleteInput } from "../shared/autocomplete-input"
import { languageCode } from "../../signals/app"

const makeEditor = () => fixture<PackagingInput>(html`<packaging-input></packaging-input>`)
const inputs = (editor: PackagingInput) =>
  Array.from(editor.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type="number"]'))
const buttons = (editor: PackagingInput) =>
  Array.from(editor.shadowRoot!.querySelectorAll<HTMLButtonElement>("button"))

const edit = async (editor: PackagingInput, value: string, index = 0) => {
  const input = inputs(editor)[index]
  input.value = value
  input.dispatchEvent(new Event("change", { bubbles: true }))
  await elementUpdated(editor)
}

describe("packaging-input", () => {
  it.each([1, undefined])("resets an unfinished units draft on replacement (%s)", async (units) => {
    const editor = await makeEditor()
    editor.packagings = [{ number_of_units: units }]
    await elementUpdated(editor)
    const input = inputs(editor)[0]
    input.focus()
    input.value = "2"
    const changed = vi.fn()
    editor.addEventListener("packaging-change", changed)
    const replacement = [{ number_of_units: units, weight_measured: 120 }]
    editor.packagings = replacement
    await elementUpdated(editor)
    expect(inputs(editor)[0]).toBe(input)
    expect(editor.shadowRoot!.activeElement).toBe(input)
    expect(input.value).toBe(units === undefined ? "" : String(units))
    input.dispatchEvent(new Event("change", { bubbles: true }))
    await elementUpdated(editor)
    expect(changed).not.toHaveBeenCalled()
    expect(editor.packagings).toEqual(replacement)
  })

  it.each([false, true])(
    "keeps row identity and focus when the host echoes an edit (clone=%s)",
    async (clone) => {
      const editor = await makeEditor()
      editor.packagings = [{ number_of_units: 1 }]
      await elementUpdated(editor)
      const input = inputs(editor)[0]
      input.focus()
      const echoed = vi.fn((event: PackagingChangeEvent) => {
        editor.packagings = clone
          ? structuredClone(event.detail.packagings)
          : event.detail.packagings
      })
      editor.addEventListener("packaging-change", echoed)
      await edit(editor, "2")
      expect(inputs(editor)[0]).toBe(input)
      expect(editor.shadowRoot!.activeElement).toBe(input)
      expect(echoed).toHaveBeenCalledTimes(1)
      expect(editor.packagings).toEqual([{ number_of_units: 2 }])
      buttons(editor).at(-1)!.click()
      await elementUpdated(editor)
      expect(inputs(editor)[0]).toBe(input)
      expect(editor.shadowRoot!.activeElement).toBe(inputs(editor)[1])
      buttons(editor)[0].click()
      await elementUpdated(editor)
      expect(editor.shadowRoot!.activeElement).toBe(inputs(editor)[0])
      expect(echoed).toHaveBeenCalledTimes(3)
    }
  )

  it("includes the current editing language in edits, additions and removals", async () => {
    const originalLanguage = languageCode.get()
    try {
      languageCode.set("en")
      const editor = await makeEditor()
      editor.packagings = [{ number_of_units: 1, shape: { id: "en:bottle", lc_name: "Bouteille" } }]
      await elementUpdated(editor)
      const changed = vi.fn<(event: PackagingChangeEvent) => void>()
      editor.addEventListener("packaging-change", changed)
      await edit(editor, "2")
      expect(changed.mock.calls[0][0].detail).toEqual({
        packagings: [{ number_of_units: 2, shape: { id: "en:bottle", lc_name: "Bouteille" } }],
        language: "en",
      })
      languageCode.set("fr")
      buttons(editor).at(-1)!.click()
      await elementUpdated(editor)
      buttons(editor)[1].click()
      await elementUpdated(editor)
      expect(changed.mock.calls.slice(1).map(([event]) => event.detail.language)).toEqual([
        "fr",
        "fr",
      ])
    } finally {
      languageCode.set(originalLanguage)
    }
  })

  it("labels each part and its controls, including inputs inside shadow roots", async () => {
    const editor = await makeEditor()
    editor.packagings = [{}, {}]
    await elementUpdated(editor)
    const parts = editor.shadowRoot!.querySelectorAll("fieldset")
    for (const [index, part] of Array.from(parts).entries()) {
      expect(part.querySelector("legend")?.textContent?.trim()).toBe(`Packaging part ${index + 1}`)
      const units = part.querySelector("input")!
      expect(units.labels?.[0].textContent?.trim()).toBe("Number of units")
      for (const [field, label] of [
        ["shape", "Shape"],
        ["material", "Material"],
      ]) {
        const autocomplete = part.querySelector<AutocompleteInput>(
          `[data-taxonomy-field="${field}"]`
        )!
        await elementUpdated(autocomplete)
        expect(autocomplete.shadowRoot!.querySelector("input")?.getAttribute("aria-label")).toBe(
          label
        )
      }
      expect(part.querySelector("button")?.getAttribute("aria-label")).toBe(
        `Remove packaging part ${index + 1}`
      )
    }
    expect(editor.shadowRoot!.querySelector("[data-add-focus]")?.textContent?.trim()).toBe(
      "Add packaging part"
    )
  })

  it.each([[], null, undefined])("accepts empty input %j without emitting", async (value) => {
    const editor = await makeEditor()
    const listener = vi.fn()
    editor.addEventListener("packaging-change", listener)
    editor.packagings = value
    await elementUpdated(editor)
    expect(inputs(editor)).toHaveLength(0)
    expect(editor.shadowRoot!.textContent).toContain("No packaging parts.")
    expect(listener).not.toHaveBeenCalled()
  })

  it("preserves additional fields and other parts without mutating input or sharing event data", async () => {
    const editor = await makeEditor()
    const source = [
      {
        number_of_units: 1,
        material: { id: "en:glass" },
        weight_measured: 120,
        extra: { note: "keep" },
      },
      { number_of_units: 3, shape: { id: "en:bottle-cap" } },
    ]
    const original = structuredClone(source)
    Object.freeze(source[0])
    Object.freeze(source)
    editor.packagings = source
    await elementUpdated(editor)
    const listener = vi.fn<(event: PackagingChangeEvent) => void>()
    editor.addEventListener("packaging-change", listener)
    await edit(editor, "2")
    const event = listener.mock.calls[0][0]
    expect(event.bubbles).toBe(true)
    expect(event.composed).toBe(true)
    expect(event.detail.packagings).toEqual([{ ...original[0], number_of_units: 2 }, original[1]])
    expect(source).toEqual(original)
    event.detail.packagings[0].material!.id = "changed-by-host"
    expect(editor.packagings![0].material!.id).toBe("en:glass")
    await edit(editor, "4", 1)
    expect(listener.mock.calls[1][0].detail.packagings[0].number_of_units).toBe(2)
  })

  it("accepts external replacements without emitting a user change", async () => {
    const editor = await makeEditor()
    editor.packagings = [{ number_of_units: 1 }]
    await elementUpdated(editor)
    await edit(editor, "2")
    const listener = vi.fn()
    editor.addEventListener("packaging-change", listener)
    editor.packagings = [{ number_of_units: 7, shape: { lc_name: "Bottle" } }]
    await elementUpdated(editor)
    expect(inputs(editor)[0].value).toBe("7")
    const shapeInput = editor.shadowRoot!.querySelector<AutocompleteInput>(
      '[data-taxonomy-field="shape"]'
    )
    expect(shapeInput?.value).toBe("Bottle")
    expect(listener).not.toHaveBeenCalled()
  })

  it("supports incomplete parts and removes cleared units", async () => {
    const editor = await makeEditor()
    editor.packagings = [{}, { number_of_units: 1 }]
    await elementUpdated(editor)
    expect(inputs(editor)[0].value).toBe("")
    await edit(editor, "", 1)
    expect(editor.packagings![1]).not.toHaveProperty("number_of_units")
  })

  it("rejects values below one, accepts decimals provisionally, and ignores unchanged values", async () => {
    const editor = await makeEditor()
    editor.packagings = [{ number_of_units: 1 }]
    await elementUpdated(editor)
    const listener = vi.fn()
    editor.addEventListener("packaging-change", listener)
    await edit(editor, "0")
    expect(editor.packagings![0].number_of_units).toBe(1)
    await edit(editor, "1")
    expect(listener).not.toHaveBeenCalled()
    await edit(editor, "1.5")
    expect(editor.packagings![0].number_of_units).toBe(1.5)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("adds parts and emits a complete copied list", async () => {
    const editor = await makeEditor()
    const listener = vi.fn<(event: PackagingChangeEvent) => void>()
    editor.addEventListener("packaging-change", listener)

    buttons(editor)[0].click()
    await elementUpdated(editor)
    expect(editor.packagings).toEqual([{}])
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.calls[0][0].detail.packagings).toEqual([{}])
    expect(editor.shadowRoot!.activeElement).toBe(inputs(editor)[0])

    buttons(editor).at(-1)!.click()
    await elementUpdated(editor)
    expect(editor.packagings).toEqual([{}, {}])
    expect(listener).toHaveBeenCalledTimes(2)
    expect(editor.shadowRoot!.activeElement).toBe(inputs(editor)[1])
  })

  it("removes only the selected part and keeps additional fields", async () => {
    const editor = await makeEditor()
    editor.packagings = [
      { number_of_units: 1, weight_measured: 120 },
      { number_of_units: 2, shape: { id: "en:bottle-cap" } },
      { number_of_units: 3, material: { id: "en:glass" } },
    ]
    await elementUpdated(editor)
    const listener = vi.fn<(event: PackagingChangeEvent) => void>()
    editor.addEventListener("packaging-change", listener)

    buttons(editor)[1].click()
    await elementUpdated(editor)
    expect(editor.packagings).toEqual([
      { number_of_units: 1, weight_measured: 120 },
      { number_of_units: 3, material: { id: "en:glass" } },
    ])
    expect(listener.mock.calls[0][0].detail.packagings).toEqual(editor.packagings)
    expect(editor.shadowRoot!.activeElement).toBe(inputs(editor)[1])
  })

  it("returns to the empty state and focuses add after removing the final part", async () => {
    const editor = await makeEditor()
    editor.packagings = [{ number_of_units: 1 }]
    await elementUpdated(editor)
    const listener = vi.fn()
    editor.addEventListener("packaging-change", listener)

    buttons(editor)[0].click()
    await elementUpdated(editor)
    expect(editor.packagings).toEqual([])
    expect(inputs(editor)).toHaveLength(0)
    expect(editor.shadowRoot!.textContent).toContain("No packaging parts.")
    expect(editor.shadowRoot!.activeElement).toBe(buttons(editor)[0])
    expect(listener).toHaveBeenCalledTimes(1)
  })
  it("edits material without mutating the input or inventing an id", async () => {
    const editor = await makeEditor()
    const source = [
      {
        number_of_units: 1,
        material: { id: "en:glass", lc_name: "Glass" },
        weight_measured: 120,
      },
      {
        shape: { id: "en:bottle-cap", lc_name: "Bottle cap" },
      },
    ]
    const original = structuredClone(source)

    editor.packagings = source
    await elementUpdated(editor)

    const listener = vi.fn<(event: PackagingChangeEvent) => void>()
    editor.addEventListener("packaging-change", listener)

    const materialInput = editor.shadowRoot!.querySelector<AutocompleteInput>(
      '[data-taxonomy-field="material"]'
    )!
    const internalInput = materialInput.shadowRoot!.querySelector("input")!

    internalInput.value = "Plastic"
    internalInput.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
    internalInput.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }))
    await elementUpdated(editor)

    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.calls[0][0].detail.packagings).toEqual([
      {
        number_of_units: 1,
        material: { lc_name: "Plastic" },
        weight_measured: 120,
      },
      original[1],
    ])
    expect(source).toEqual(original)
  })
  it("confirms a selected shape once, even when the field loses focus", async () => {
    const editor = await makeEditor()
    editor.packagings = [
      {
        shape: { id: "en:bottle", lc_name: "Bottle" },
        weight_measured: 120,
      },
    ]
    await elementUpdated(editor)

    const listener = vi.fn<(event: PackagingChangeEvent) => void>()
    editor.addEventListener("packaging-change", listener)

    const shapeInput = editor.shadowRoot!.querySelector<AutocompleteInput>(
      '[data-taxonomy-field="shape"]'
    )!

    shapeInput.suggestions = [{ value: "Box" }]
    shapeInput.value = ""
    await elementUpdated(shapeInput)

    const internalInput = shapeInput.shadowRoot!.querySelector("input")!
    internalInput.dispatchEvent(new Event("focus"))
    await elementUpdated(shapeInput)

    const suggestion = shapeInput.shadowRoot!.querySelector<HTMLElement>(".autocomplete-item")!
    suggestion.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }))

    internalInput.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }))
    await elementUpdated(editor)

    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.calls[0][0].detail.packagings).toEqual([
      {
        shape: { lc_name: "Box" },
        weight_measured: 120,
      },
    ])
  })
})
