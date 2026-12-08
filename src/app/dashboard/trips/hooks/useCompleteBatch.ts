import { useMutation } from '@tanstack/react-query'
import { baseAPI } from '@/common/services/baseApi'
import { logError } from '@/common/utils/logError'
import { notify } from '@/common/utils/notify'
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints'

interface UseCompleteBatchProps {
  batchId: string
  onSuccess?: () => void
}

export const useCompleteBatch = ({ batchId, onSuccess }: UseCompleteBatchProps) => {
  return useMutation({
    mutationFn: async () => {
      const response = await baseAPI.post(API_ENDPOINTS.TRIPS.EDIT_BATCH(batchId), { isCompleted: true })
      return response.data
    },
    onSuccess: () => {
      notify.success('Batch marked as completed!')
      onSuccess?.()
    },
    onError: (error: Error) => {
      const axiosError = error as { response?: { data?: { message?: string } } }
      const errorMessage = axiosError?.response?.data?.message || error?.message || 'Failed to mark batch as completed'
      notify.error(errorMessage)
      logError({
        error: errorMessage,
        location: 'useCompleteBatch',
        when: 'marking batch as completed',
      })
    },
  })
}
