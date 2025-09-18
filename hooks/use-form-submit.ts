import { useState } from "react"
import { submitForm, type SubmitFormOptions } from "@/lib/forms/submit"
import { useToast } from "@/hooks/use-toast"

export type UseFormSubmitOptions = {
  formName: string
  onSuccess?: (response: any) => void
  onError?: (err: Error) => void
  showToasts?: boolean
}

export function useFormSubmit(options: UseFormSubmitOptions) {
  const { formName, onSuccess, onError, showToasts = true } = options
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  async function submit(fields: SubmitFormOptions["fields"]) {
    try {
      setIsSubmitting(true)
      const res = await submitForm({ formName, fields })
      if (showToasts) {
        toast({ title: "Submitted", description: "Your request has been received." })
      }
      onSuccess?.(res)
      return res
    } catch (e: any) {
      const err = e instanceof Error ? e : new Error(String(e))
      if (showToasts) {
        toast({ title: "Submission failed", description: err.message, variant: "destructive" })
      }
      onError?.(err)
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }

  return { isSubmitting, submit }
}
