import { afterEach, expect, it, vi } from "vitest"
import { fetchIngredientsDetectionInsights } from "../../signals/ingredient-detection"
import { RobotoffIngredientDetection } from "./robotoff-ingredient-detection"

vi.mock("../../signals/ingredient-detection", () => ({
  fetchIngredientsDetectionInsights: vi.fn().mockResolvedValue([]),
}))

afterEach(() => {
  document.body.replaceChildren()
  vi.clearAllMocks()
})

it("refetches ingredient insights when campaigns are added, changed or removed", async () => {
  const element = new RobotoffIngredientDetection()
  element.productCode = "123"
  document.body.append(element)
  await element.updateComplete

  const calls = vi.mocked(fetchIngredientsDetectionInsights).mock.calls
  expect(calls[0][1]).not.toHaveProperty("campaigns")
  for (const campaigns of ["llm", "a,b"]) {
    element.setAttribute("campaigns", campaigns)
    await element.updateComplete
    expect(fetchIngredientsDetectionInsights).toHaveBeenLastCalledWith("123", {
      ...calls[0][1],
      campaigns,
    })
  }

  element.removeAttribute("campaigns")
  await element.updateComplete
  expect(calls).toHaveLength(4)
  expect(calls[3]).toEqual(calls[0])
})

it("does not publish results from a previous campaign after a newer request", async () => {
  let finish!: () => void
  vi.mocked(fetchIngredientsDetectionInsights).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = () => resolve([])
      })
  )
  const element = new RobotoffIngredientDetection()
  const dispatch = vi.spyOn(element, "dispatchIngredientDetectionStateEvent")
  element.campaigns = "first"
  document.body.append(element)
  await element.updateComplete
  element.campaigns = "second"
  await element.updateComplete
  await vi.waitFor(() => expect(dispatch).toHaveBeenCalledTimes(1))
  finish()
  await element.updateComplete
  expect(dispatch).toHaveBeenCalledTimes(1)
})
