import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { render } from "lit"
import { AnnotationAnswer } from "../../types/robotoff"
import type { LoadingButton } from "../shared/loading-button"
import type { RobotoffNutrientExtractionForm } from "./robotoff-nutrient-extraction-form"
import "./robotoff-nutrient-extraction-form"

describe("robotoff-nutrient-extraction-form submit row", () => {
  let el: RobotoffNutrientExtractionForm
  let container: HTMLDivElement

  // Renders only the submit row: the full form needs an insight and the nutrients taxonomies.
  const renderSubmitRow = async (loading: AnnotationAnswer | null | undefined) => {
    el.loading = loading as AnnotationAnswer | undefined
    render(el.renderSubmitRow(), container)
    const buttons = [...container.querySelectorAll("loading-button")] as LoadingButton[]
    await Promise.all(buttons.map((button) => button.updateComplete))
    return buttons.map((button) => button.shadowRoot!.querySelector("button") as HTMLButtonElement)
  }

  beforeEach(() => {
    el = document.createElement("robotoff-nutrient-extraction-form")
    container = document.createElement("div")
    document.body.appendChild(container)
  })

  afterEach(() => {
    container.remove()
  })

  it.each([
    ["accept", AnnotationAnswer.ACCEPT_AND_ADD_DATA],
    ["invalidate", AnnotationAnswer.REFUSE],
    ["skip", AnnotationAnswer.SKIP],
  ])("disables Submit, Skip and Invalidate while a %s is being sent", async (_label, answer) => {
    const buttons = await renderSubmitRow(answer)

    expect(buttons.map((button) => button.disabled)).toEqual([true, true, true])
  })

  it.each([
    ["undefined", undefined],
    ["null (loading attribute removed)", null],
  ])("enables the buttons when loading is %s", async (_label, loading) => {
    const buttons = await renderSubmitRow(loading)

    expect(buttons.map((button) => button.disabled)).toEqual([false, false, false])
  })
})
