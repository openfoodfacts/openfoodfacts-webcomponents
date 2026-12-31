import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { AnnotationAnswer, type IngredientDetectionInsight } from "../../types/robotoff"
import type { LoadingButton } from "../shared/loading-button"
import type { RobotoffIngredientDetectionForm } from "./robotoff-ingredient-detection-form"
import "./robotoff-ingredient-detection-form"

const insight = {
  id: "insight-1",
  source_image: "/123/1.jpg",
  data: { text: "sugar, wheat flour", bounding_box: [0, 0, 1, 1], rotation: 0 },
} as unknown as IngredientDetectionInsight

const getButtons = async (el: RobotoffIngredientDetectionForm) => {
  const loadingButtons = [...el.shadowRoot!.querySelectorAll("loading-button")] as LoadingButton[]
  await Promise.all(loadingButtons.map((button) => button.updateComplete))
  return loadingButtons.map(
    (button) => button.shadowRoot!.querySelector("button") as HTMLButtonElement
  )
}

describe("robotoff-ingredient-detection-form", () => {
  let el: RobotoffIngredientDetectionForm

  beforeEach(async () => {
    el = document.createElement("robotoff-ingredient-detection-form")
    el.insight = insight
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
  ])("disables every button while a %s is being sent", async (_label, answer) => {
    el.loading = answer
    await el.updateComplete

    const buttons = await getButtons(el)
    expect(buttons.length).toBeGreaterThan(0)
    expect(buttons.every((button) => button.disabled)).toBe(true)
  })

  it("enables the buttons again when the loading property is cleared", async () => {
    el.loading = AnnotationAnswer.REFUSE
    await el.updateComplete
    el.loading = undefined
    await el.updateComplete

    const buttons = await getButtons(el)
    expect(buttons.every((button) => !button.disabled)).toBe(true)
  })
})
