import { EventState } from "../constants"
import type { RobotoffConfigurationOptions } from "./robotoff"
import type { FolksonomyConfigurationOptions } from "./folksonomy"
import type { Funding } from "./news-feed"

export type OffWebcomponentConfigurationOptions = {
  robotoffConfiguration: RobotoffConfigurationOptions
  languageCode: string
  countryCode: string
  assetsImagesPath: string
  folksonomyConfiguration: FolksonomyConfigurationOptions
  openfoodfactsApiUrl: string
}

export type Product = {
  name: string
  price: number
  description: string
  imgUrl: string
}

export type BasicStateEventDetail = {
  state: EventState
}

export type QuestionStateEventDetail = {
  index?: number
  numberOfQuestions?: number
} & BasicStateEventDetail

export type QuestionStateEvent = CustomEvent<QuestionStateEventDetail>

/** `funding` is set while the meter shows figures. */
export type DonationMeterStateEventDetail = {
  funding?: Funding
} & BasicStateEventDetail

export type DonationBannerStateEventDetail = {
  action: "dismiss" | "minimize" | "already-donated" | "click"
  variant: string | null
  amount?: number
  interval?: "1M" | "1T"
}

export type DonationBannerStateEvent = CustomEvent<DonationBannerStateEventDetail>

export type AutocompleteInputChangeEventDetail = {
  value: string
  filteredSuggestions: AutocompleteSuggestion[]
  matching?: AutocompleteSuggestion
}

export type AutocompleteInputChangeEvent = CustomEvent<AutocompleteInputChangeEventDetail>

export type AutocompleteInputSubmitEventDetail = {
  value: string
}

export type AutocompleteInputSubmitEvent = CustomEvent<AutocompleteInputSubmitEventDetail>

export type AutocompleteSuggestionSelectEvent = CustomEvent<AutocompleteSuggestion>

export type AutocompleteSuggestion = {
  label?: string
  value: string
  /**
   * Optional number of uses, shown in parentheses after the label.
   */
  count?: number
  isNotFound?: boolean
}

export type CropperImageBoundingBox = {
  x: number
  y: number
  width: number
  height: number
}

export type CropResult = {
  newBoundingBox: CropperImageBoundingBox
  oldBoundingBox?: CropperImageBoundingBox
  rotation: number
}

export type TextCorrectorHighlightInput = {
  value: string
}
