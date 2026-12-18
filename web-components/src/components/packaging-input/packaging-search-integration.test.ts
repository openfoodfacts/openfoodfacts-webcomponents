import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { elementUpdated, fixture } from "@open-wc/testing/pure"
import { html } from "lit"
import type { PackagingComponent } from "@openfoodfacts/openfoodfacts-nodejs"
import { fetchPackagingSuggestions } from "../../api/taxonomies"
import { countryCode, languageCode } from "../../signals/app"
import { openfoodfactsApiUrl } from "../../signals/openfoodfacts"
import type { AutocompleteInput } from "../shared/autocomplete-input"
import { PackagingInput, type PackagingChangeEvent } from "./packaging-input"

vi.mock("../../api/taxonomies", () => ({ fetchPackagingSuggestions: vi.fn() }))

type Field = "shape" | "material"
const fields = ["shape", "material"] as const
const api = vi.mocked(fetchPackagingSuggestions)
const configuration = {
  language: languageCode.get(),
  country: countryCode.get(),
  apiUrl: openfoodfactsApiUrl.get(),
}

beforeEach(() => {
  api.mockReset().mockResolvedValue([])
  vi.useFakeTimers()
})
afterEach(() => {
  languageCode.set(configuration.language)
  countryCode.set(configuration.country)
  openfoodfactsApiUrl.set(configuration.apiUrl)
})

async function editorWith(parts: PackagingComponent[] = [{}]) {
  const editor = await fixture<PackagingInput>(html`<packaging-input></packaging-input>`)
  editor.packagings = parts
  await settle(editor)
  return editor
}
async function settle(editor: PackagingInput, delay = 0) {
  await vi.advanceTimersByTimeAsync(delay)
  await elementUpdated(editor)
  for (const input of editor.shadowRoot!.querySelectorAll<AutocompleteInput>(
    "autocomplete-input"
  )) {
    await elementUpdated(input)
  }
}
function fieldOf(editor: PackagingInput, field: Field = "shape", index = 0) {
  const autocomplete = editor.shadowRoot!.querySelectorAll<AutocompleteInput>(
    `[data-taxonomy-field="${field}"]`
  )[index]
  return { autocomplete, input: autocomplete.shadowRoot!.querySelector("input")! }
}
function type(input: HTMLInputElement, value: string) {
  input.value = value
  input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }))
}
function press(input: HTMLInputElement, key: string, isComposing = false) {
  const event = new KeyboardEvent("keydown", {
    key,
    isComposing,
    bubbles: true,
    composed: true,
    cancelable: true,
  })
  input.dispatchEvent(event)
  return event
}
function deferred() {
  let resolve!: (suggestions: string[]) => void
  const promise = new Promise<string[]>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
function changes(editor: PackagingInput) {
  const listener = vi.fn<(event: PackagingChangeEvent) => void>()
  editor.addEventListener("packaging-change", listener)
  return listener
}

describe("packaging input taxonomy search", () => {
  it.each(fields)(
    "connects %s focus to the configured taxonomy and displays loading/empty states",
    async (field) => {
      const editor = await editorWith([{ [field]: { lc_name: "Query" } }])
      const pending = deferred()
      api.mockReturnValueOnce(pending.promise)
      fieldOf(editor, field).input.focus()
      await settle(editor)
      expect(api).toHaveBeenCalledWith({
        taxonomy: field === "shape" ? "packaging_shapes" : "packaging_materials",
        text: "Query",
        language: languageCode.get(),
        country: countryCode.get(),
        apiUrl: openfoodfactsApiUrl.get(),
      })
      const status = editor.shadowRoot!.querySelector(`[data-search-status="${field}"]`)!
      expect(status.textContent?.trim()).toBe("Searching for suggestions...")
      pending.resolve([])
      await settle(editor)
      expect(status.textContent?.trim()).toBe("No suggestions found.")
    }
  )

  it.each(fields)(
    "preserves the %s error across focus changes and retries explicitly",
    async (field) => {
      const editor = await editorWith([{ [field]: { lc_name: "Draft" } }])
      const { input, autocomplete } = fieldOf(editor, field)
      api.mockRejectedValueOnce(new Error("Offline")).mockResolvedValueOnce(["Recovered"])
      input.focus()
      await settle(editor)
      expect(
        editor.shadowRoot!.querySelector(`[data-search-status="${field}"]`)?.textContent?.trim()
      ).toBe("Could not load suggestions.")
      const retry = editor.shadowRoot!.querySelector<HTMLButtonElement>(`[data-retry="${field}"]`)!
      expect(retry.textContent?.trim()).toBe(`Retry ${field} suggestions`)
      input.blur()
      await settle(editor)
      input.focus() // Window focus may return before the pointer click on Retry.
      await settle(editor)
      retry.focus()
      retry.blur()
      await settle(editor)
      expect(editor.shadowRoot!.querySelector(`[data-retry="${field}"]`)).toBe(retry)
      expect(input.value).toBe("Draft")
      expect(api).toHaveBeenCalledTimes(1)
      retry.focus()
      retry.click()
      await settle(editor)
      expect(api).toHaveBeenCalledTimes(2)
      expect(autocomplete.shadowRoot!.activeElement).toBe(input)
      expect(autocomplete.shadowRoot!.querySelector('[role="option"]')?.textContent?.trim()).toBe(
        "Recovered"
      )
    }
  )

  it.each(fields)("waits for composition to end in %s", async (field) => {
    const editor = await editorWith()
    const { input } = fieldOf(editor, field)
    const changed = changes(editor)
    type(input, "b")
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, composed: true }))
    type(input, "bo")
    await settle(editor, 500)
    expect(api).not.toHaveBeenCalled()
    input.value = "bottle"
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, composed: true }))
    type(input, "bottle")
    await settle(editor, 249)
    expect(api).not.toHaveBeenCalled()
    await settle(editor, 1)
    expect(api).toHaveBeenCalledTimes(1)
    expect(api).toHaveBeenLastCalledWith(expect.objectContaining({ text: "bottle" }))
    expect(changed).not.toHaveBeenCalled()
  })

  it("does not commit or select on a composing Enter", async () => {
    const editor = await editorWith()
    const { input, autocomplete } = fieldOf(editor)
    const changed = changes(editor)
    api.mockResolvedValue(["Bottle"])
    input.focus()
    await settle(editor)
    press(input, "ArrowDown")
    await settle(editor)
    expect(press(input, "Enter", true).defaultPrevented).toBe(false)
    await settle(editor)
    expect(changed).not.toHaveBeenCalled()
    expect(autocomplete.shadowRoot!.querySelector('[role="option"]')).not.toBeNull()
    press(input, "Enter")
    await settle(editor)
    expect(changed).toHaveBeenCalledTimes(1)
  })

  it.each([
    { name: "language", signal: languageCode, value: "es" },
    { name: "country", signal: countryCode, value: "es" },
    { name: "apiUrl", signal: openfoodfactsApiUrl, value: "https://example.test" },
  ] as const)(
    "restarts the search and rejects old suggestions when $name changes",
    async ({ name, signal, value }) => {
      const editor = await editorWith()
      const { input, autocomplete } = fieldOf(editor)
      const old = deferred()
      api.mockReturnValueOnce(old.promise).mockResolvedValueOnce(["New suggestion"])
      input.focus()
      await settle(editor)
      const nextValue =
        signal.get() !== value ? value : name === "apiUrl" ? "https://another.example.test" : "de"
      signal.set(nextValue)
      await settle(editor)
      await settle(editor)
      expect(api).toHaveBeenCalledTimes(2)
      expect(api).toHaveBeenLastCalledWith(expect.objectContaining({ [name]: nextValue }))
      old.resolve(["Old suggestion"])
      await settle(editor)
      expect(autocomplete.suggestions).toEqual([{ value: "New suggestion" }])
      const changed = changes(editor)
      press(input, "ArrowDown")
      await settle(editor)
      press(input, "Enter")
      await settle(editor)
      expect(changed.mock.calls[0][0].detail.language).toBe(languageCode.get())
    }
  )

  it("discards pending suggestions when a part is removed", async () => {
    const editor = await editorWith([
      { shape: { lc_name: "Bottle" } },
      { shape: { lc_name: "Cap" } },
    ])
    const pending = deferred()
    api.mockReturnValueOnce(pending.promise)
    fieldOf(editor).input.focus()
    await settle(editor)
    editor.shadowRoot!.querySelector<HTMLButtonElement>("fieldset button")!.click()
    await settle(editor)
    pending.resolve(["Old Bottle suggestion"])
    await settle(editor)
    expect(fieldOf(editor).autocomplete.value).toBe("Cap")
    expect(fieldOf(editor).autocomplete.suggestions).toEqual([])
  })

  it.each([1, 2])(
    "invalidates an external replacement with %s parts without emitting",
    async (length) => {
      const editor = await editorWith([{ shape: { lc_name: "Bottle" } }])
      const old = fieldOf(editor)
      const pending = deferred()
      const changed = changes(editor)
      api.mockReturnValueOnce(pending.promise)
      old.input.focus()
      await settle(editor)
      editor.packagings = Array.from({ length }, () => ({ shape: { lc_name: "Box" } }))
      await settle(editor)
      pending.resolve(["Old Bottle suggestion"])
      await settle(editor)
      const current = fieldOf(editor)
      expect(current.input.value).toBe("Box")
      expect(current.autocomplete.suggestions).toEqual([])
      expect(current.input === old.input).toBe(length === 1)
      expect(changed).not.toHaveBeenCalled()
    }
  )

  it.each([null, undefined])(
    "invalidates a pending search when the host clears the list with %s",
    async (value) => {
      const editor = await editorWith()
      const pending = deferred()
      api.mockReturnValueOnce(pending.promise)
      fieldOf(editor).input.focus()
      await settle(editor)
      editor.packagings = value
      await settle(editor)
      expect(editor.shadowRoot!.querySelector("autocomplete-input")).toBeNull()
      editor.packagings = [{ shape: { lc_name: "New part" } }]
      await settle(editor)
      pending.resolve(["Old suggestion"])
      await settle(editor)
      expect(fieldOf(editor).autocomplete.suggestions).toEqual([])
      expect(fieldOf(editor).input.value).toBe("New part")
    }
  )

  it("resets an unconfirmed draft on a same-text external replacement without replacing its input", async () => {
    const editor = await editorWith([{ shape: { lc_name: "Bottle" } }])
    const { input } = fieldOf(editor)
    input.focus()
    await settle(editor)
    type(input, "Unconfirmed draft")
    await settle(editor)
    editor.packagings = [{ shape: { lc_name: "Bottle" } }]
    await settle(editor)
    expect(fieldOf(editor).input).toBe(input)
    expect(input.value).toBe("Bottle")
    expect(fieldOf(editor).autocomplete.shadowRoot!.activeElement).toBe(input)
  })

  it("does not restart a queued configuration search after disconnection and can reconnect", async () => {
    const editor = await editorWith()
    const { input, autocomplete } = fieldOf(editor)
    const pending = deferred()
    api.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(["New suggestion"])
    const container = editor.parentElement!
    input.focus()
    await settle(editor)
    languageCode.set(languageCode.get() === "es" ? "fr" : "es")
    editor.remove()
    pending.resolve(["Old suggestion"])
    await vi.advanceTimersByTimeAsync(0)
    await elementUpdated(editor)
    expect(api).toHaveBeenCalledTimes(1)
    container.append(editor)
    await settle(editor)
    expect(autocomplete.suggestions).toEqual([])
    input.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }))
    await settle(editor)
    expect(api).toHaveBeenCalledTimes(2)
    expect(autocomplete.suggestions).toEqual([{ value: "New suggestion" }])
  })

  it.each([
    { name: "language", signal: languageCode, value: "es" },
    { name: "country", signal: countryCode, value: "es" },
    { name: "apiUrl", signal: openfoodfactsApiUrl, value: "https://example.test" },
  ] as const)(
    "uses the selected label when $name restarts the search",
    async ({ name, signal, value }) => {
      const editor = await editorWith([{ shape: { lc_name: "bot" } }])
      const { input } = fieldOf(editor)
      api.mockResolvedValue(["Bottle"])
      input.focus()
      await settle(editor)
      press(input, "ArrowDown")
      await settle(editor)
      press(input, "Enter")
      await settle(editor)
      expect(input.value).toBe("Bottle")
      const nextValue =
        signal.get() !== value ? value : name === "apiUrl" ? "https://another.example.test" : "de"
      signal.set(nextValue)
      await settle(editor)
      expect(api).toHaveBeenCalledTimes(2)
      expect(api).toHaveBeenLastCalledWith(
        expect.objectContaining({ text: "Bottle", [name]: nextValue })
      )
    }
  )

  it.each(fields)(
    "keeps the %s draft through loading and emits its language only on confirmation",
    async (field) => {
      languageCode.set("en")
      const editor = await editorWith([{ [field]: { lc_name: "Texte original" } }])
      const { input } = fieldOf(editor, field)
      const pending = deferred()
      api.mockResolvedValueOnce([]).mockReturnValueOnce(pending.promise)
      const changed = changes(editor)
      input.focus()
      await settle(editor)
      type(input, "New text")
      await settle(editor, 250)
      expect(input.value).toBe("New text")
      pending.resolve(["New suggestion"])
      await settle(editor)
      expect(input.value).toBe("New text")
      expect(editor.packagings![0][field]?.lc_name).toBe("Texte original")
      expect(changed).not.toHaveBeenCalled()
      input.blur()
      await settle(editor)
      expect(changed).toHaveBeenCalledTimes(1)
      expect(changed.mock.calls[0][0].detail).toEqual({
        packagings: [{ [field]: { lc_name: "New text" } }],
        language: "en",
      })
    }
  )

  it.each([
    { field: "shape", query: "bot", result: "Container", method: "keyboard" },
    { field: "material", query: "pet", result: "Plastic", method: "mouse" },
  ] as const)(
    "selects an API $field suggestion without local filtering using $method",
    async ({ field, query, result, method }) => {
      languageCode.set("en")
      const editor = await editorWith([{ [field]: { lc_name: query } }])
      const { input, autocomplete } = fieldOf(editor, field)
      const changed = changes(editor)
      api.mockResolvedValue([result])
      input.focus()
      await settle(editor)
      if (method === "keyboard") {
        press(input, "ArrowDown")
        await settle(editor)
        press(input, "Enter")
      } else {
        autocomplete
          .shadowRoot!.querySelector('[role="option"]')!
          .dispatchEvent(new MouseEvent("mousedown", { bubbles: true, composed: true }))
      }
      await settle(editor)
      input.blur()
      await settle(editor)
      expect(changed).toHaveBeenCalledTimes(1)
      expect(changed.mock.calls[0][0].detail).toEqual({
        packagings: [{ [field]: { lc_name: result } }],
        language: "en",
      })
    }
  )

  it("keeps material results when an earlier shape response arrives", async () => {
    const editor = await editorWith()
    const pending = deferred()
    api.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(["Plastic"])
    fieldOf(editor, "shape").input.focus()
    await settle(editor)
    const { input, autocomplete } = fieldOf(editor, "material")
    input.focus()
    await settle(editor)
    pending.resolve(["Bottle"])
    await settle(editor)
    expect(autocomplete.suggestions).toEqual([{ value: "Plastic" }])
    expect(fieldOf(editor, "shape").autocomplete.suggestions).toEqual([])
  })

  it.each(fields)(
    "removes old %s options immediately and keeps the draft until new results arrive",
    async (field) => {
      const editor = await editorWith()
      const { input, autocomplete } = fieldOf(editor, field)
      const pending = deferred()
      api.mockResolvedValueOnce(["Old suggestion"]).mockReturnValueOnce(pending.promise)
      input.focus()
      await settle(editor)
      press(input, "ArrowDown")
      await settle(editor)
      const selected = vi.fn()
      autocomplete.addEventListener("suggestion-select", selected)
      type(input, "New text")
      press(input, "Enter") // Before rendering, stale options must already be unavailable.
      await settle(editor)
      expect(selected).not.toHaveBeenCalled()
      expect(autocomplete.shadowRoot!.querySelector('[role="option"]')).toBeNull()
      await settle(editor, 250)
      pending.resolve(["New suggestion"])
      await settle(editor)
      expect(input.value).toBe("New text")
      expect(autocomplete.shadowRoot!.querySelector('[role="option"]')?.textContent?.trim()).toBe(
        "New suggestion"
      )
    }
  )

  it("keeps the active field and pending search when a host echoes the event", async () => {
    const editor = await editorWith()
    const { input, autocomplete } = fieldOf(editor)
    const changed = changes(editor)
    editor.addEventListener("packaging-change", (event: PackagingChangeEvent) => {
      editor.packagings = event.detail.packagings
    })
    const pending = deferred()
    api.mockResolvedValueOnce([]).mockReturnValueOnce(pending.promise)
    input.focus()
    await settle(editor)
    type(input, "Bottle")
    await settle(editor, 250)
    press(input, "Enter")
    await settle(editor)
    expect(fieldOf(editor).input).toBe(input)
    expect(autocomplete.shadowRoot!.activeElement).toBe(input)
    pending.resolve(["Bottle cap"])
    await settle(editor)
    expect(autocomplete.suggestions).toEqual([{ value: "Bottle cap" }])
    expect(changed).toHaveBeenCalledTimes(1)
    expect(api).toHaveBeenCalledTimes(2)
  })
})
