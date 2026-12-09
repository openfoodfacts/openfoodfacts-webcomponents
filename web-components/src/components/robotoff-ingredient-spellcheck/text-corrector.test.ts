import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { AnnotationAnswer } from "../../types/robotoff"
import type { TextCorrector } from "./text-corrector"
import "./text-corrector"

/**
 * Returns the Edit, Skip and Save buttons (the inner button of each loading-button).
 */
const getButtons = (el: TextCorrector) => {
  const root = el.shadowRoot!
  const edit = [...root.querySelectorAll(".text-section button")] as HTMLButtonElement[]
  const loadingButtons = [...root.querySelectorAll(".submit-buttons loading-button")].map(
    (loadingButton) => loadingButton.shadowRoot!.querySelector("button") as HTMLButtonElement
  )
  return [...edit, ...loadingButtons]
}

describe("text-corrector", () => {
  let el: TextCorrector

  beforeEach(async () => {
    el = document.createElement("text-corrector")
    el.original = "sugar, wheat flour"
    el.correction = "sugar, wheat flour"
    document.body.appendChild(el)
    await el.updateComplete
  })

  afterEach(() => {
    el.remove()
  })

  it.each([
    ["accept", AnnotationAnswer.ACCEPT],
    ["refuse", AnnotationAnswer.REFUSE],
    ["skip", AnnotationAnswer.SKIP],
  ])(
    "disables the Edit, Skip and Save buttons while a %s is being sent",
    async (_label, answer) => {
      el.loading = answer
      await el.updateComplete

      const buttons = getButtons(el)
      expect(buttons).toHaveLength(3)
      expect(buttons.every((button) => button.disabled)).toBe(true)
    }
  )

  it("enables the Edit and Skip buttons again when the loading attribute is removed", async () => {
    el.setAttribute("loading", String(AnnotationAnswer.REFUSE))
    await el.updateComplete
    el.removeAttribute("loading")
    await el.updateComplete

    const [edit, skip] = getButtons(el)
    expect(edit.disabled).toBe(false)
    expect(skip.disabled).toBe(false)
  })
})
