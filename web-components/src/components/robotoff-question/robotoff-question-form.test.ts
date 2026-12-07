import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { AnnotationAnswer, type Question } from "../../types/robotoff"
import type { RobotoffQuestionForm } from "./robotoff-question-form"
import "./robotoff-question-form"

const { answerQuestion } = vi.hoisted(() => ({ answerQuestion: vi.fn() }))

vi.mock("../../signals/questions", () => ({ answerQuestion }))

const question = {
  insight_id: "insight-1",
  question: "Does the product contain gluten?",
  value: "gluten",
  source_image_url: "",
} as Question

const getButtons = (el: RobotoffQuestionForm) =>
  [...el.shadowRoot!.querySelectorAll("loading-button")].map(
    (loadingButton) => loadingButton.shadowRoot!.querySelector("button") as HTMLButtonElement
  )

describe("robotoff-question-form", () => {
  let el: RobotoffQuestionForm

  beforeEach(async () => {
    answerQuestion.mockReset()
    el = document.createElement("robotoff-question-form")
    el.question = question
    document.body.appendChild(el)
    await el.updateComplete
  })

  afterEach(() => {
    el.remove()
  })

  it.each([
    ["Yes", AnnotationAnswer.ACCEPT],
    ["No", AnnotationAnswer.REFUSE],
    ["Skip", AnnotationAnswer.SKIP],
  ])("disables every answer button while %s is being sent", async (_label, answer) => {
    el.loading = answer
    await el.updateComplete

    expect(getButtons(el).map((button) => button.disabled)).toEqual([true, true, true])
  })

  it("enables the answer buttons when nothing is being sent", () => {
    expect(getButtons(el).map((button) => button.disabled)).toEqual([false, false, false])
  })

  it("sends only one answer when other buttons are clicked while No is being sent", async () => {
    answerQuestion.mockReturnValue(new Promise(() => {}))
    const [yes, no, skip] = getButtons(el)

    no.click()
    await el.updateComplete
    yes.click()
    skip.click()

    expect(answerQuestion).toHaveBeenCalledTimes(1)
    expect(answerQuestion).toHaveBeenCalledWith("insight-1", AnnotationAnswer.REFUSE)
  })
})
