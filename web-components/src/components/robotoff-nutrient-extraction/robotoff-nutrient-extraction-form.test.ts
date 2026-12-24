import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fixture, elementUpdated } from "@open-wc/testing/pure"
import { html } from "lit"
import { InsightAnnotationSize, type NutrientsInsight } from "../../types/robotoff"
import { countryCode } from "../../signals/app"
import { nutrientsOrderByCountryCode } from "../../signals/openfoodfacts"
import { nutrientTaxonomyById } from "../../signals/taxonomies"
import type { RobotoffNutrientExtractionForm } from "./robotoff-nutrient-extraction-form"
import "./robotoff-nutrient-extraction-form"

const createInsight = (id: string, size: InsightAnnotationSize): NutrientsInsight => ({
  id,
  barcode: "1234567890123",
  type: "nutrient_extraction",
  timestamp: null,
  completed_at: null,
  annotation: null,
  annotated_result: null,
  n_votes: 0,
  username: null,
  countries: [],
  brands: [],
  process_after: null,
  value_tag: null,
  value: null,
  source_image: null,
  automatic_processing: false,
  server_type: "off",
  unique_scans_n: 0,
  reserved_barcode: false,
  predictor: "",
  predictor_version: "",
  campaign: [],
  confidence: null,
  bounding_box: null,
  data: {
    entities: { postprocessed: [] },
    nutrients: {
      [`sugars_${size}`]: {
        end: 1,
        text: "2 g",
        unit: "g",
        score: 1,
        start: 0,
        valid: true,
        value: "2",
        entity: "sugars",
        char_end: 3,
        char_start: 0,
      },
    },
  },
})

const getSelection = (element: RobotoffNutrientExtractionForm) =>
  element.shadowRoot!.querySelector<HTMLSelectElement>('select[name="serving_size_select"]')!

describe("nutrient extraction annotation basis", () => {
  const originalOrder = nutrientsOrderByCountryCode.get()
  const originalTaxonomy = nutrientTaxonomyById.get()

  beforeEach(() => {
    vi.useFakeTimers()
    nutrientsOrderByCountryCode.setItem(countryCode.get(), {
      sugars: { index: 0, displayInEditForm: true },
    })
    nutrientTaxonomyById.setItem("sugars", {
      id: "sugars",
      name: { en: "Sugars" },
      unit: { en: "g" },
    })
  })

  afterEach(() => {
    nutrientsOrderByCountryCode.set(originalOrder)
    nutrientTaxonomyById.set(originalTaxonomy)
  })

  it("preserves a user-selected serving basis when product data arrives later", async () => {
    const element = await fixture<RobotoffNutrientExtractionForm>(
      html`<robotoff-nutrient-extraction-form
        .insight=${createInsight("first", InsightAnnotationSize.CENTGRAMS)}
      ></robotoff-nutrient-extraction-form>`
    )

    await vi.advanceTimersByTimeAsync(500)
    await elementUpdated(element)

    expect(getSelection(element).value).toBe(InsightAnnotationSize.CENTGRAMS)
    getSelection(element).value = InsightAnnotationSize.SERVING
    getSelection(element).dispatchEvent(new Event("change", { bubbles: true }))
    await elementUpdated(element)
    expect(element.insightAnnotationSize).toBe(InsightAnnotationSize.SERVING)

    element.nutrimentsData = {
      nutriments: { sugars_serving: 4, sugars_unit: "g" },
      serving_size: "30 g",
    }
    await elementUpdated(element)
    await vi.advanceTimersByTimeAsync(500)
    await elementUpdated(element)

    expect(getSelection(element).value).toBe(InsightAnnotationSize.SERVING)
    expect(element.insightAnnotationSize).toBe(InsightAnnotationSize.SERVING)
    expect(
      element.shadowRoot!.querySelector<HTMLInputElement>('input[name="sugars_serving"]')?.value
    ).toBe("4")

    element.insight = createInsight("second", InsightAnnotationSize.CENTGRAMS)
    element.nutrimentsData = undefined
    await elementUpdated(element)
    await vi.advanceTimersByTimeAsync(500)
    await elementUpdated(element)

    expect(getSelection(element).value).toBe(InsightAnnotationSize.CENTGRAMS)
  })
})
