import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { elementUpdated, fixture } from "@open-wc/testing/pure"
import { html } from "lit"
import folksonomyApi from "../../api/folksonomy"
import type { AutocompleteInput } from "../shared/autocomplete-input"
import type { FolksonomyEditorRow } from "./folksonomy-editor-row"

vi.mock("../../api/folksonomy", () => ({
  default: {
    fetchKeys: vi.fn(),
    fetchValues: vi.fn(),
    addProductProperty: vi.fn(),
    updateProductProperty: vi.fn(),
    deleteProductProperty: vi.fn(),
  },
}))

beforeAll(async () => {
  await import("./folksonomy-editor-row")
})

const getAutocompletes = (row: FolksonomyEditorRow) =>
  Array.from(row.shadowRoot!.querySelectorAll<AutocompleteInput>("autocomplete-input"))

const getInnerInput = (autocomplete: AutocompleteInput) =>
  autocomplete.shadowRoot!.querySelector<HTMLInputElement>("input")!

const typeIntoAutocomplete = async (autocomplete: AutocompleteInput, value: string) => {
  const input = getInnerInput(autocomplete)
  input.value = value
  input.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
  await elementUpdated(autocomplete)
}

const pressEnter = async (
  target: HTMLElement,
  options: { repeat?: boolean; isComposing?: boolean } = {}
) => {
  const event = new KeyboardEvent("keydown", {
    key: "Enter",
    repeat: options.repeat ?? false,
    bubbles: true,
    composed: true,
    cancelable: true,
  })
  if (options.isComposing) {
    Object.defineProperty(event, "isComposing", { value: true })
  }
  target.dispatchEvent(event)
  return event
}

describe("folksonomy-editor-row", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(folksonomyApi.fetchKeys).mockResolvedValue([])
    vi.mocked(folksonomyApi.fetchValues).mockResolvedValue([])
    vi.mocked(folksonomyApi.addProductProperty).mockResolvedValue({
      key: "variety",
      value: "greenskin",
      version: 1,
    })
    vi.mocked(folksonomyApi.updateProductProperty).mockResolvedValue({
      key: "Origin",
      value: "Spain",
      version: 2,
    })
  })

  describe("new row (empty)", () => {
    const mountEmptyRow = async () => {
      const row = await fixture<FolksonomyEditorRow>(html`
        <folksonomy-editor-row
          product-code="5030075022480"
          page-type="edit"
          row-number="1"
          empty
        ></folksonomy-editor-row>
      `)
      await elementUpdated(row)
      const [keyAutocomplete, valueAutocomplete] = getAutocompletes(row)
      await elementUpdated(keyAutocomplete)
      await elementUpdated(valueAutocomplete)
      return { row, keyAutocomplete, valueAutocomplete }
    }

    it("submits once on Enter in value input when there are no suggestions", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()
      const onAddRow = vi.fn()
      row.addEventListener("add-row", onAddRow)

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")
      await pressEnter(getInnerInput(valueAutocomplete))
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).toHaveBeenCalledTimes(1)
      expect(folksonomyApi.addProductProperty).toHaveBeenCalledWith(
        "5030075022480",
        "variety",
        "greenskin",
        1
      )
      expect(onAddRow).toHaveBeenCalledTimes(1)
      expect(onAddRow.mock.calls[0][0].detail).toEqual({ key: "variety", value: "greenskin" })
      expect(keyAutocomplete.value).toBe("")
      expect(valueAutocomplete.value).toBe("")
    })

    it("submits once on Enter in value input when suggestions exist and none is highlighted", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      valueAutocomplete.suggestions = [{ value: "greenskin" }, { value: "russet" }]
      await elementUpdated(valueAutocomplete)
      await typeIntoAutocomplete(valueAutocomplete, "green")
      await pressEnter(getInnerInput(valueAutocomplete))
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).toHaveBeenCalledTimes(1)
      expect(folksonomyApi.addProductProperty).toHaveBeenCalledWith(
        "5030075022480",
        "variety",
        "green",
        1
      )
    })

    it("submits once on Enter in value input when typing an exact-match suggestion", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      valueAutocomplete.suggestions = [{ value: "greenskin" }, { value: "russet" }]
      await elementUpdated(valueAutocomplete)
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")
      await pressEnter(getInnerInput(valueAutocomplete))
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).toHaveBeenCalledTimes(1)
      expect(folksonomyApi.addProductProperty).toHaveBeenCalledWith(
        "5030075022480",
        "variety",
        "greenskin",
        1
      )
    })

    it("submits once on Enter in key input when both key and value are filled", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")
      await pressEnter(getInnerInput(keyAutocomplete))
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).toHaveBeenCalledTimes(1)
    })

    it("preserves value when Enter matches a key suggestion differing only by case", async () => {
      vi.mocked(folksonomyApi.addProductProperty).mockResolvedValue({
        key: "Variety",
        value: "greenskin",
        version: 1,
      })
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")
      keyAutocomplete.suggestions = [{ value: "Variety" }, { value: "origin" }]
      await elementUpdated(keyAutocomplete)

      await pressEnter(getInnerInput(keyAutocomplete))
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).toHaveBeenCalledTimes(1)
      expect(folksonomyApi.addProductProperty).toHaveBeenCalledWith(
        "5030075022480",
        "Variety",
        "greenskin",
        1
      )
    })

    it("clears value when selecting a different key suggestion", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")
      keyAutocomplete.suggestions = [{ value: "variety_extra" }, { value: "origin" }]
      await elementUpdated(keyAutocomplete)

      const keyInput = getInnerInput(keyAutocomplete)
      keyInput.dispatchEvent(new Event("focus"))
      await elementUpdated(keyAutocomplete)
      keyInput.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true })
      )
      await elementUpdated(keyAutocomplete)
      await pressEnter(keyInput)
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()
      expect(keyAutocomplete.value).toBe("variety_extra")
      expect(valueAutocomplete.value).toBe("")
    })

    it("selects highlighted value suggestion on Enter without submitting the row", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      valueAutocomplete.suggestions = [{ value: "greenskin" }, { value: "russet" }]
      await elementUpdated(valueAutocomplete)
      const valueInput = getInnerInput(valueAutocomplete)
      valueInput.dispatchEvent(new Event("focus"))
      await elementUpdated(valueAutocomplete)

      valueInput.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true })
      )
      await elementUpdated(valueAutocomplete)
      await pressEnter(valueInput)
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()
      expect(valueAutocomplete.value).toBe("greenskin")
    })

    it("selects highlighted key suggestion on Enter without submitting the row", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()
      keyAutocomplete.suggestions = [{ value: "variety" }, { value: "origin" }]
      await elementUpdated(keyAutocomplete)

      const keyInput = getInnerInput(keyAutocomplete)
      keyInput.dispatchEvent(new Event("focus"))
      await elementUpdated(keyAutocomplete)

      keyInput.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true })
      )
      await elementUpdated(keyAutocomplete)
      await pressEnter(keyInput)
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()
      expect(keyAutocomplete.value).toBe("variety")
      expect(valueAutocomplete.value).toBe("")
    })

    it("opens new-key-modal when confirming highlighted not-found option without submitting", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "brand_new_key")
      await typeIntoAutocomplete(valueAutocomplete, "some_value")
      keyAutocomplete.suggestions = [{ value: "origin" }]
      await elementUpdated(keyAutocomplete)
      const keyInput = getInnerInput(keyAutocomplete)
      keyInput.dispatchEvent(new Event("focus"))
      await elementUpdated(keyAutocomplete)
      keyInput.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true })
      )
      await elementUpdated(keyAutocomplete)
      await pressEnter(keyInput)
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()
      expect(row.shadowRoot!.querySelector("new-key-modal")).not.toBeNull()
    })

    it("does not submit on Enter when key or value is empty", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await pressEnter(getInnerInput(valueAutocomplete))
      await elementUpdated(row)
      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()

      await typeIntoAutocomplete(keyAutocomplete, "")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")
      await pressEnter(getInnerInput(valueAutocomplete))
      await elementUpdated(row)
      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()
    })

    it("keeps Submit button click working", async () => {
      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()
      const submitBtn = row.shadowRoot!.querySelector<HTMLButtonElement>("#create-button")!

      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")
      submitBtn.click()
      await elementUpdated(row)

      expect(folksonomyApi.addProductProperty).toHaveBeenCalledTimes(1)
    })

    it("ignores repeat and composing Enter events and guards concurrent submissions", async () => {
      let resolveAdd!: (val: { key: string; value: string; version: number }) => void
      vi.mocked(folksonomyApi.addProductProperty).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveAdd = resolve
          })
      )

      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()
      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")

      const valueInput = getInnerInput(valueAutocomplete)
      await pressEnter(valueInput, { repeat: true })
      await pressEnter(valueInput, { isComposing: true })
      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()

      await pressEnter(valueInput)
      await pressEnter(valueInput)
      expect(folksonomyApi.addProductProperty).toHaveBeenCalledTimes(1)

      resolveAdd({ key: "variety", value: "greenskin", version: 1 })
      await new Promise((resolve) => setTimeout(resolve, 0))
      await elementUpdated(row)
    })

    it("only clears fields that still match the submitted draft after add resolves", async () => {
      let resolveAdd!: (val: { key: string; value: string; version: number }) => void
      vi.mocked(folksonomyApi.addProductProperty).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveAdd = resolve
          })
      )

      const { row, keyAutocomplete, valueAutocomplete } = await mountEmptyRow()
      await typeIntoAutocomplete(keyAutocomplete, "variety")
      await typeIntoAutocomplete(valueAutocomplete, "greenskin")

      await pressEnter(getInnerInput(valueAutocomplete))
      await typeIntoAutocomplete(valueAutocomplete, "russet")

      resolveAdd({ key: "variety", value: "greenskin", version: 1 })
      await new Promise((resolve) => setTimeout(resolve, 0))
      await elementUpdated(row)

      expect(keyAutocomplete.value).toBe("")
      expect(valueAutocomplete.value).toBe("russet")
    })
  })

  describe("edit row", () => {
    const mountEditRow = async () => {
      const row = await fixture<FolksonomyEditorRow>(html`
        <folksonomy-editor-row
          product-code="5030075022480"
          key="Origin"
          value="France"
          version="1"
          page-type="edit"
          row-number="1"
        ></folksonomy-editor-row>
      `)
      await elementUpdated(row)
      return row
    }

    it("saves once on Enter in editable input, exits edit mode, and dispatches update-row", async () => {
      const row = await mountEditRow()
      const onUpdateRow = vi.fn()
      row.addEventListener("update-row", onUpdateRow)

      const input = row.shadowRoot!.querySelector<HTMLInputElement>("input.input")!
      input.value = "Spain"
      input.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
      await elementUpdated(row)

      await pressEnter(input)
      await new Promise((resolve) => setTimeout(resolve, 0))
      await elementUpdated(row)

      expect(folksonomyApi.updateProductProperty).toHaveBeenCalledTimes(1)
      expect(folksonomyApi.updateProductProperty).toHaveBeenCalledWith(
        "5030075022480",
        "Origin",
        "Spain",
        1
      )
      expect(onUpdateRow).toHaveBeenCalledTimes(1)
      expect(onUpdateRow.mock.calls[0][0].detail).toEqual({
        key: "Origin",
        value: "Spain",
        version: 2,
      })
      expect(row.shadowRoot!.querySelector("input.input")).toBeNull()
    })

    it("keeps Save button click working", async () => {
      const row = await mountEditRow()
      const buttons = Array.from(row.shadowRoot!.querySelectorAll("button"))

      const saveBtn = buttons.find((b) => b.textContent?.trim() === "Save")!
      const input = row.shadowRoot!.querySelector<HTMLInputElement>("input.input")!
      input.value = "Spain"
      input.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
      await elementUpdated(row)

      saveBtn.click()
      await new Promise((resolve) => setTimeout(resolve, 0))
      await elementUpdated(row)

      expect(folksonomyApi.updateProductProperty).toHaveBeenCalledTimes(1)
    })

    it("ignores repeat and composing Enter events and guards concurrent saves", async () => {
      let resolveUpdate!: (val: { key: string; value: string; version: number }) => void
      vi.mocked(folksonomyApi.updateProductProperty).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveUpdate = resolve
          })
      )

      const row = await mountEditRow()
      const input = row.shadowRoot!.querySelector<HTMLInputElement>("input.input")!

      await pressEnter(input, { repeat: true })
      await pressEnter(input, { isComposing: true })
      expect(folksonomyApi.updateProductProperty).not.toHaveBeenCalled()

      await pressEnter(input)
      await pressEnter(input)
      expect(folksonomyApi.updateProductProperty).toHaveBeenCalledTimes(1)

      resolveUpdate({ key: "Origin", value: "France", version: 2 })
      await new Promise((resolve) => setTimeout(resolve, 0))
      await elementUpdated(row)
    })

    it("does not submit on Enter from Cancel button, Delete button, or property link", async () => {
      const row = await mountEditRow()
      const buttons = Array.from(row.shadowRoot!.querySelectorAll("button"))
      const cancelBtn = buttons.find((b) => b.textContent?.trim() === "Cancel")!
      const deleteBtn = buttons.find((b) => b.textContent?.trim() === "Delete")!
      const link = row.shadowRoot!.querySelector<HTMLAnchorElement>("a.property-link")!

      await pressEnter(cancelBtn)
      await pressEnter(deleteBtn)
      await pressEnter(link)
      await elementUpdated(row)

      expect(folksonomyApi.updateProductProperty).not.toHaveBeenCalled()
      expect(folksonomyApi.addProductProperty).not.toHaveBeenCalled()
    })

    it("does not save on Enter when row switches from edit to view mode", async () => {
      const row = await mountEditRow()
      const input = row.shadowRoot!.querySelector<HTMLInputElement>("input.input")!

      row.pageType = "view"
      await elementUpdated(row)

      await pressEnter(input)
      await elementUpdated(row)

      expect(folksonomyApi.updateProductProperty).not.toHaveBeenCalled()
    })
  })
})
