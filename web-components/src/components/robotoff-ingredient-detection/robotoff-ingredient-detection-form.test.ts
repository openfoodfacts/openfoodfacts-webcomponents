import { describe, expect, it } from "vitest"
import "./robotoff-ingredient-detection-form"
import { CropMode } from "../shared/zoomable-image"
import type { CropResult } from "../../types"

describe("Robotoff ingredient detection crop", () => {
  it.each([
    { polygonCrop: false, mode: CropMode.CROP },
    { polygonCrop: true, mode: CropMode.POLYGON },
  ])("opens the configured crop mode ($mode) and returns to read mode", ({ polygonCrop, mode }) => {
    const form = document.createElement("robotoff-ingredient-detection-form")
    form.polygonCrop = polygonCrop

    expect(form.cropMode).toBe(CropMode.CROP_READ)
    form.toggleCropMode()
    expect(form.cropMode).toBe(mode)
    expect(form.isLoading).toBe(true)

    form.toggleCropMode()
    expect(form.cropMode).toBe(CropMode.CROP_READ)
    expect(form.isLoading).toBe(false)
  })

  it("defaults to rectangular cropping", () => {
    const form = document.createElement("robotoff-ingredient-detection-form")
    form.toggleCropMode()

    expect(form.cropMode).toBe(CropMode.CROP)
  })

  it("stores the enclosing rectangle when a polygon crop is saved", () => {
    const form = document.createElement("robotoff-ingredient-detection-form")
    form.polygonCrop = true
    form.image = new Image()
    Object.defineProperties(form.image, {
      naturalWidth: { value: 200 },
      naturalHeight: { value: 100 },
    })
    form.toggleCropMode()
    const boundingBox = { x: 20, y: 30, width: 100, height: 50 }

    form.onCropSave(
      new CustomEvent<CropResult>("submit", {
        detail: { newBoundingBox: boundingBox, oldBoundingBox: boundingBox, rotation: 90 },
      })
    )

    expect(form.data.bounding_box).toEqual([0.3, 0.1, 0.8, 0.6])
    expect(form.data.rotation).toBe(90)
    expect(form.cropMode).toBe(CropMode.CROP_READ)
  })
})
