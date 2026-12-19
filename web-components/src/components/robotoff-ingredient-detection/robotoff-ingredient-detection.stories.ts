import type { Meta, StoryObj } from "@storybook/web-components-vite"
import { html } from "lit"
import "./robotoff-ingredient-detection"

type CropStoryArgs = { polygonCrop: boolean }

const meta: Meta<CropStoryArgs> = {
  title: "Components/Robotoff/Ingredient Detection",
  component: "robotoff-ingredient-detection",
  parameters: {
    layout: "centered",
  },
  args: { polygonCrop: false },
  render: ({ polygonCrop }) => html`
    <robotoff-ingredient-detection .polygonCrop=${polygonCrop}></robotoff-ingredient-detection>
  `,
}
export default meta

type Story = StoryObj<CropStoryArgs>

export const Basic: Story = {}

/** Use “I'll propose a better crop” to edit the four corners in the Robotoff flow. */
export const Polygon: Story = {
  args: { polygonCrop: true },
}
