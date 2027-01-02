import { fixture, html } from "@open-wc/testing/pure"
import { expect, it, vi } from "vitest"
import type { NutriPatrolFlagForm } from "./nutripatrol-flag-form"
import "./nutripatrol-flag-form"

const createFlag = vi.hoisted(() => vi.fn())
vi.mock("@openfoodfacts/openfoodfacts-nodejs", () => ({
  NutriPatrol: class {
    createFlag = createFlag
  },
}))

it.each(["success", "error", "rejection"])(
  "ignores a stale %s after reopening the form",
  async (outcome) => {
    createFlag.mockReset()
    let finish!: () => void
    createFlag.mockReturnValueOnce(
      new Promise((resolve, reject) => {
        finish = () => {
          if (outcome === "rejection") reject(new Error("offline"))
          else resolve(outcome === "error" ? { error: "failed" } : {})
        }
      })
    )
    HTMLDialogElement.prototype.showModal = vi.fn()
    HTMLDialogElement.prototype.close = vi.fn()
    const el = await fixture<NutriPatrolFlagForm>(
      html`<nutripatrol-flag-form open user-id="tester"></nutripatrol-flag-form>`
    )
    const root = el.shadowRoot!
    root.querySelector<HTMLButtonElement>(".submit-btn")!.click()
    expect(createFlag).toHaveBeenCalledOnce()
    root.querySelector<HTMLButtonElement>(".close-btn")!.click()
    await el.updateComplete
    el.open = true
    await el.updateComplete
    const comment = root.querySelector("textarea")!
    comment.value = "Second report"
    comment.dispatchEvent(new Event("input"))

    if (outcome !== "success") {
      createFlag.mockReturnValueOnce(new Promise(() => {}))
      root.querySelector<HTMLButtonElement>(".submit-btn")!.click()
      await el.updateComplete
      expect(createFlag).toHaveBeenCalledTimes(2)
    }
    vi.useFakeTimers()
    finish()
    await vi.advanceTimersByTimeAsync(3100)
    expect(root.querySelector(".error")).toBeNull()
    expect(root.querySelector<HTMLButtonElement>(".submit-btn")?.disabled).toBe(
      outcome !== "success"
    )
    expect(el.open).toBe(true)
    expect(root.querySelector("textarea")?.value).toBe("Second report")
  }
)
