import type { Meta, StoryObj } from "@storybook/web-components-vite"
import "./robotoff-ingredient-detection"
import { Polygon as ImageCropPolygon } from "../image-crop/image-crop.stories"

const meta: Meta = {
  title: "Components/Robotoff/Ingredient Detection",
  component: "robotoff-ingredient-detection",
  parameters: {
    layout: "centered",
  },
}
export default meta

type Story = StoryObj

export const Basic: Story = {
  args: {},
}

/** Polygon image cropper: move the four corners around an angled ingredient label. */
export const Polygon: Story = {
  ...ImageCropPolygon,
  args: { ...ImageCropPolygon.args, "show-buttons": true },
  // The cropper is full width, so it needs a layout that does not shrink it
  parameters: { layout: "padded" },
}
