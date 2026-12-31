import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { elementUpdated, fixture } from "@open-wc/testing/pure"
import { html } from "lit"
import { InsightAnnotationSize, type NutrientsInsight } from "../../types/robotoff"
import type { NutrimentsProductType } from "../../types/openfoodfacts"
import type { RobotoffNutrientExtractionForm } from "./robotoff-nutrient-extraction-form"

beforeAll(async () => {
  await import("./robotoff-nutrient-extraction-form")
})

const createInsight = (
  id: string,
  nutrients: Record<string, unknown> = { salt_100g: { value: "", unit: "g" } }
) =>
  ({
    id,
    data: { entities: { postprocessed: [] }, nutrients },
  }) as unknown as NutrientsInsight

const getInput = (element: RobotoffNutrientExtractionForm, name: string) =>
  element.shadowRoot!.querySelector<HTMLInputElement>(`input[name='${name}']`)!

const getServingSizeInput = (element: RobotoffNutrientExtractionForm) =>
  getInput(element, "serving_size")

const showInsight = async (element: RobotoffNutrientExtractionForm, id: string) => {
  element.insight = createInsight(id)
  element.onUpdateInsight()
  await elementUpdated(element)
}

describe("robotoff-nutrient-extraction-form", () => {
  it("resets the serving size typed for the previous product", async () => {
    const element = await fixture<RobotoffNutrientExtractionForm>(
      html`<robotoff-nutrient-extraction-form
        .insight=${createInsight("first-product")}
      ></robotoff-nutrient-extraction-form>`
    )
    getServingSizeInput(element).value = "30 g"

    await showInsight(element, "second-product")

    expect(getServingSizeInput(element).value).toBe("")
  })

  it("resets the nutrient values typed for the previous product", async () => {
    const element = await fixture<RobotoffNutrientExtractionForm>(
      html`<robotoff-nutrient-extraction-form
        .insight=${createInsight("first-product")}
      ></robotoff-nutrient-extraction-form>`
    )
    getInput(element, "salt_100g").value = "1.2"

    await showInsight(element, "second-product")

    expect(getInput(element, "salt_100g").value).toBe("")
  })

  it("keeps the serving size typed for the current product when re-rendering", async () => {
    const element = await fixture<RobotoffNutrientExtractionForm>(
      html`<robotoff-nutrient-extraction-form
        .insight=${createInsight("first-product")}
      ></robotoff-nutrient-extraction-form>`
    )
    getServingSizeInput(element).value = "30 g"

    element.requestUpdate()
    await elementUpdated(element)

    expect(getServingSizeInput(element).value).toBe("30 g")
  })

  it("shows the data of the next product as soon as the product changes", async () => {
    const element = await fixture<RobotoffNutrientExtractionForm>(
      html`<robotoff-nutrient-extraction-form
        .insight=${createInsight("first-product", { serving_size: { value: "30 g", start: 0 } })}
      ></robotoff-nutrient-extraction-form>`
    )
    expect(getServingSizeInput(element).value).toBe("30 g")

    // Change the product like the parent component does, without calling onUpdateInsight()
    element.insight = createInsight("second-product")
    await elementUpdated(element)

    expect(getServingSizeInput(element).value).toBe("")
  })

  it("clears the errors and the nutrient being added when the product changes", async () => {
    const element = await fixture<RobotoffNutrientExtractionForm>(
      html`<robotoff-nutrient-extraction-form
        .insight=${createInsight("first-product")}
      ></robotoff-nutrient-extraction-form>`
    )
    const state = element as unknown as { errors: Record<string, string> }
    state.errors = { salt_100g: "Invalid value" }
    element.autocompleteValue = "Calc"
    await elementUpdated(element)

    element.insight = createInsight("second-product")
    await elementUpdated(element)

    expect(state.errors).toEqual({})
    expect(element.autocompleteValue).toBe("")
  })

  describe("debounced update", () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    const createForm = async () => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
      const element = await fixture<RobotoffNutrientExtractionForm>(
        html`<robotoff-nutrient-extraction-form
          .insight=${createInsight("first-product")}
        ></robotoff-nutrient-extraction-form>`
      )
      vi.runAllTimers()
      await elementUpdated(element)
      return element
    }

    it("does not reset a choice made just after the product changes", async () => {
      const element = await createForm()

      element.insight = createInsight("second-product")
      await elementUpdated(element)
      element.insightAnnotationSize = InsightAnnotationSize.SERVING
      await elementUpdated(element)
      vi.runAllTimers()
      await elementUpdated(element)

      expect(element.insightAnnotationSize).toBe(InsightAnnotationSize.SERVING)
    })

    it("still updates the form when the product data arrives later", async () => {
      const element = await createForm()

      element.nutrimentsData = { serving_size: "50 g", nutriments: {} } as NutrimentsProductType
      await elementUpdated(element)
      vi.runAllTimers()
      await elementUpdated(element)

      expect(getServingSizeInput(element).value).toBe("50 g")
    })
  })
})
