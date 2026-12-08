import { useQueryClient } from '@tanstack/react-query'
import { useBatchFormStore } from '../store'
import { validateBatchForm, prepareSubmissionData, scrollToTop } from '../utils'
import usePostData from '@/common/services/usePostData'
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints'

interface UseFormSubmissionProps {
  tripId?: string
  isEditMode?: boolean
  batchId?: string
  onSuccess?: () => void
}

export const useFormSubmission = ({ tripId, isEditMode = false, batchId, onSuccess }: UseFormSubmissionProps) => {
  const queryClient = useQueryClient()
  const { setValidationErrors } = useBatchFormStore()

  const { mutate, isPending } = usePostData({
    url: isEditMode && batchId ? API_ENDPOINTS.TRIPS.EDIT_BATCH(batchId) : API_ENDPOINTS.TRIPS.CREATE_HOST_BATCH,
    onSuccess: () => {
      // Batch view, trip batch list, schedule and home all cache batch data
      queryClient.invalidateQueries()
      onSuccess?.()
    },
  })

  const handleSubmit = () => {
    if (isPending) return
    const formData = useBatchFormStore.getState()
    const validation = validateBatchForm(formData, { isEditMode })

    if (!validation.isValid) {
      setValidationErrors(validation.errors)
      scrollToTop()
      return
    }

    mutate(prepareSubmissionData(formData, tripId!))
  }

  return {
    handleSubmit,
    isSubmitting: isPending,
  }
}
