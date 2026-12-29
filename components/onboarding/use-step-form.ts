import { useRouter } from "next/navigation";
import { useRef, useState, type RefObject } from "react";
import { z } from "zod";

import { getFieldMessages } from "@/lib/api/field-messages";
import type { FieldMessages } from "@/lib/api/responses";
import { OutdatedPageError, RefusedValuesError } from "@/lib/onboarding/client";
import { FIELD_MESSAGES } from "@/lib/onboarding/constants";
import { getStep, type StepId } from "@/lib/onboarding/steps";
import type { OnboardingState } from "@/lib/onboarding/types";

import { useOnboarding, useSaveOnboarding } from "./use-onboarding";

/** The values of a form, as its fields hold them. */
export type FormValues = Record<string, string>;

/** The props of one text field, date field or dropdown. */
export type FieldProps = {
  name: string;
  value: string;
  onChange: (event: { target: { value: string } }) => void;
  onBlur: () => void;
};

type StepFormOptions<Values extends FormValues> = {
  stepId: StepId;
  initialState: OnboardingState | null;
  /** The rules of this step. The server checks the same ones. */
  schema: z.ZodType;
  /** Turns the saved state into the values of the form. */
  toValues: (state: OnboardingState | null) => Values;
  /** Turns the values of the form into the details to save. */
  toDetails: (values: Values) => Record<string, unknown>;
  /** Called after a save that worked. */
  onSaved?: () => void;
};

/** What the parts of a step's form need. */
export type StepFormControl = {
  stepId: StepId;
  state: OnboardingState | null;
  formRef: RefObject<HTMLFormElement | null>;
  /** The step that opens when the running save ends, or null when nothing is being saved. */
  savingTarget: StepId | null;
  hasSaveFailed: boolean;
  /** The save failed, and trying again can't help. */
  isPageOutdated: boolean;
  /** Saves, and opens this step. With the id of the open step, it only saves. */
  save: (target: StepId) => void;
  tryAgain: () => void;
  closeMessage: () => void;
};

function getControls(form: HTMLFormElement | null): HTMLInputElement[] {
  const controls = form ? Array.from(form.elements) : [];
  return controls.filter((control) => control instanceof HTMLInputElement);
}

/** Finds the dates that are only half typed. The browser gives them an empty value, so the schema can't see them. */
function getUnfinishedDates(form: HTMLFormElement | null): FieldMessages {
  const unfinished = getControls(form).filter((control) => control.validity.badInput);
  return Object.fromEntries(unfinished.map((control) => [control.name, FIELD_MESSAGES.date]));
}

function focusFirstError(form: HTMLFormElement | null, errors: FieldMessages): void {
  getControls(form)
    .find((control) => control.name in errors)
    ?.focus();
}

function omitField(messages: FieldMessages, name: string): FieldMessages {
  return Object.fromEntries(Object.entries(messages).filter(([field]) => field !== name));
}

/** What a step with no fields saves: only where the advisor stopped. */
const NO_FIELDS = {
  schema: z.object({}),
  toValues: () => ({}),
  toDetails: () => ({}),
};

/** The behavior of a step with no fields of its own. Its buttons save only where the advisor stopped. */
export function useStepWithoutFields(stepId: StepId, initialState: OnboardingState | null) {
  return useStepForm({ stepId, initialState, ...NO_FIELDS }).control;
}

/** The behavior of a step's form: its values, its messages, and saving it. */
export function useStepForm<Values extends FormValues>({
  stepId,
  initialState,
  schema,
  toValues,
  toDetails,
  onSaved,
}: StepFormOptions<Values>) {
  const router = useRouter();
  const state = useOnboarding(initialState);
  const saveOnboarding = useSaveOnboarding();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(() => toValues(state));
  const [errors, setErrors] = useState<FieldMessages>({});
  const [failedTarget, setFailedTarget] = useState<StepId | null>(null);
  const [isPageOutdated, setIsPageOutdated] = useState(false);

  function findErrors(): FieldMessages {
    const result = schema.safeParse(toDetails(values));
    const messages = result.success ? {} : getFieldMessages(result.error);
    return { ...messages, ...getUnfinishedDates(formRef.current) };
  }

  function showErrors(messages: FieldMessages): void {
    setErrors(messages);
    focusFirstError(formRef.current, messages);
  }

  function setValue(name: keyof Values & string, value: string): void {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => omitField(current, name));
  }

  function checkField(name: string): void {
    const message = findErrors()[name];
    if (message) setErrors((current) => ({ ...current, [name]: message }));
  }

  async function save(target: StepId): Promise<void> {
    if (saveOnboarding.isPending) return;

    const messages = findErrors();
    if (Object.keys(messages).length > 0) {
      setFailedTarget(null);
      return showErrors(messages);
    }

    try {
      await saveOnboarding.mutateAsync({
        step: target,
        details: toDetails(values),
      });
      setFailedTarget(null);
      onSaved?.();
      if (target !== stepId) router.push(getStep(target).url);
    } catch (error) {
      if (error instanceof RefusedValuesError) {
        setFailedTarget(null);
        showErrors(error.fields);
      } else {
        setFailedTarget(target);
        setIsPageOutdated(error instanceof OutdatedPageError);
      }
    }
  }

  const control: StepFormControl = {
    stepId,
    state,
    formRef,
    savingTarget: saveOnboarding.isPending ? saveOnboarding.variables.step : null,
    hasSaveFailed: failedTarget !== null,
    isPageOutdated,
    save,
    tryAgain: () => save(failedTarget ?? stepId),
    closeMessage: () => setFailedTarget(null),
  };

  function getFieldProps(name: keyof Values & string): FieldProps {
    return {
      name,
      value: values[name],
      onChange: (event) => setValue(name, event.target.value),
      onBlur: () => {
        // An empty field is not a mistake while the person is still filling in the form.
        if (values[name] !== "" || name in getUnfinishedDates(formRef.current)) checkField(name);
      },
    };
  }

  return { control, values, errors, setValue, getFieldProps };
}
