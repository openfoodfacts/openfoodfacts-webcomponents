export const DEFAULT_ROBOTOFF_CONFIGURATION = {
  apiUrl: "https://robotoff.openfoodfacts.org/api/v1",
  dryRun: false,
  imgUrl: "https://images.openfoodfacts.org/images/products",
}

export const DEFAULT_FOLKSONOMY_CONFIGURATION = {
  apiUrl: "https://api.folksonomy.openfoodfacts.org",
}

export const DEFAULT_NUTRI_PATROL_CONFIGURATION = {
  imgUrl: "https://world.openfoodfacts.org/images/logos/logo-variants/RVB_ICON_WHITE_BG_OFF.svg",
}
export const PAGE_SIZE = 25

export enum EventType {
  CLOSE = "close",
  SUCCESS = "success",
  SAVE = "save",
  SUBMIT = "submit",
  CROP = "crop",
  CROP_ERROR = "crop-error",
  REFUSE = "refuse",
  SKIP = "skip",
  QUESTION_STATE = "question-state",
  NUTRIENT_STATE = "nutrient-state",
  BARCODE_SCANNER_STATE = "barcode-scanner-state",
  INGREDIENT_SPELLCHECK_STATE = "ingredient-spellcheck-state",
  INGREDIENT_DETECTION_STATE = "ingredient-detection-state",
  DONATION_METER_STATE = "donation-meter-state",
  DONATION_BANNER_STATE = "donation-banner-state",
  INPUT = "INPUT",
}

export enum DonationBannerVariant {
  CAMPAIGN = "campaign",
  STRIP = "strip",
  SHEET = "sheet",
  BAR = "bar",
  CLASSIC_SHEET = "classic-sheet",
  CLASSIC_PANEL = "classic-panel",
  CLASSIC_BAR = "classic-bar",
}

export enum DonationBannerAction {
  DISMISS = "dismiss",
  MINIMIZE = "minimize",
  ALREADY_DONATED = "already-donated",
  CLICK = "click",
}

export enum DonationInterval {
  MONTHLY = "1M",
  ONE_TIME = "1T",
}

export enum LoadingState {
  NOT_LOADED = "not-loaded",
  LOADING = "loading",
  LOADED = "loaded",
}

export const DEFAULT_LANGUAGE_CODE = "en"
export const DEFAULT_COUNTRY_CODE = "fr"

export enum EventState {
  LOADING = "loading", // loading data
  NO_DATA = "no-data", // no data to display
  HAS_DATA = "has-data", // data to display
  ANNOTATED = "annotated", // user do one annotation
  FINISHED = "FINISHED", // user do all annotations
  ERROR = "error", // an error occurred during annotation
}

export const DEFAULT_ASSETS_IMAGES_PATH = "/assets/images"

export const SELECT_ICON_FILE_NAME = "carret-bottom.svg"
export const WHITE_SELECT_ICON_FILE_NAME = "white-carret-bottom.svg"

export enum RobotoffContributionType {
  QUESTIONS = "questions",
  INGREDIENT_SPELLCHECK = "ingredient_spellcheck",
  NUTRIENT_EXTRACTION = "nutrient_extraction",
  INGREDIENT_DETECTION = "ingredient_detection",
}

export const STATIC_HOST = "https://static.openfoodfacts.org"
