import { LIMITS } from "@/lib/onboarding/constants";

/** The longest name that a signature accepts, with room for spaces at its ends. */
export const MAX_NAME_LENGTH = LIMITS.textLength * 2;

/** The header with the version of the details in a form. */
export const VERSION_HEADER = "Form-Version";

/** The texts of a form card. */
export const FORM_CARD = {
  readAndSign: "Read and sign",
  signAgain: "Your details changed. Please sign again.",
} as const;

/** The texts of the drawer where the advisor reads and signs a form. */
export const SIGN_DRAWER = {
  loading: "Loading the form",
  loadFailed: "We couldn’t open the form. Check your connection and try again.",
  tryAgain: "Try again",
  formChanged: "Your details changed. Read the form again before you sign it.",
  download: "Download",
  hint: "Scroll to the end of the form to sign it.",
} as const;

/** The texts of the signature, after the last page. */
export const SIGNATURE = {
  title: "Sign this form",
  name: "Type your legal name",
  agreement: "I read this form and agree to sign it electronically.",
  agreementMissing: "Check this box to sign the form.",
  cancel: "Cancel",
  sign: "Sign",
  failed: "We couldn’t save your signature. Check your connection and try again.",
} as const;
