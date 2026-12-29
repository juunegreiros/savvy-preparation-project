import { useMutation, useQuery } from "@tanstack/react-query";

import { useShowSavedDocument } from "@/components/onboarding/use-onboarding";
import { API_ERROR } from "@/lib/api/constants";
import type { FormType } from "@/lib/documents/constants";
import { fetchForm, signForm } from "@/lib/forms/client";
import { SIGNATURE } from "@/lib/forms/constants";
import type { SignatureInput } from "@/lib/forms/validation";
import { RefusedSaveError, RefusedValuesError } from "@/lib/onboarding/client";

/** Reads the PDF of a form each time the drawer opens. It never reads it again by itself, because the advisor would lose their place in it. */
export function useForm(type: FormType) {
  return useQuery({
    queryKey: ["forms", type],
    queryFn: () => fetchForm(type),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });
}

function isFormChanged(error: Error | null): boolean {
  return error instanceof RefusedSaveError && error.code === API_ERROR.formChanged;
}

function getProblem(error: Error | null): string | null {
  if (!error || error instanceof RefusedValuesError || isFormChanged(error)) return null;
  // The app failed, so the advisor can only try again. Any other refusal has its own message.
  const isRefusal = error instanceof RefusedSaveError && error.code !== API_ERROR.unexpected;
  return isRefusal ? error.message : SIGNATURE.failed;
}

type SignFormOptions = {
  onSigned: () => void;
  /** The details changed after the advisor opened the form. */
  onFormChanged: () => void;
};

/** Signs one form. */
export function useSignForm(type: FormType, { onSigned, onFormChanged }: SignFormOptions) {
  const showSavedDocument = useShowSavedDocument(type);
  const { mutate, error, isPending } = useMutation({
    mutationFn: (input: SignatureInput) => signForm(type, input),
    onSuccess: async (state) => {
      await showSavedDocument(state);
      onSigned();
    },
    onError: (refusal) => {
      if (isFormChanged(refusal)) onFormChanged();
    },
  });

  return {
    sign: mutate,
    isSigning: isPending,
    /** What is wrong with the name, or undefined. */
    nameProblem: error instanceof RefusedValuesError ? error.fields.name : undefined,
    /** Why the form was not signed, or null. A wrong name and a changed form have their own messages. */
    problem: getProblem(error),
    /** The details changed after the advisor opened the form, so it was opened again. */
    hasFormChanged: isFormChanged(error),
  };
}
