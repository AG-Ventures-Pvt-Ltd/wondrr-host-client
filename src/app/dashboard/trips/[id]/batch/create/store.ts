import { create } from 'zustand'
import { BatchFormState, BatchFormData } from './types'

// Function, not a constant, so a reset days after page load still defaults to today
const getInitialFormData = (): BatchFormData => ({
  startDateTime: `${new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })}T00:00`,
  endDateTime: '',
  meetingPoint: [],
  dropPoint: [],
  pointOfContact: {
    name: '',
    phone: '',
  },
  totalSeats: null,
  addOnPrice: null,
  status: 'draft',
  closeBooking: '',
})

export const useBatchFormStore = create<BatchFormState>((set) => ({
  ...getInitialFormData(),
  validationErrors: [],

  updateField: (field, value) =>
    set((state) => ({
      [field]: value,
      validationErrors: state.validationErrors.length > 0 ? [] : state.validationErrors,
    })),

  updatePointOfContact: (field, value) =>
    set((state) => ({
      pointOfContact: { ...state.pointOfContact, [field]: value },
      validationErrors: state.validationErrors.length > 0 ? [] : state.validationErrors,
    })),

  updateMeetingPoint: (index, field, value) =>
    set((state) => {
      const updatedMeetingPoints = [...state.meetingPoint]
      updatedMeetingPoints[index] = {
        ...updatedMeetingPoints[index],
        [field]: field === 'pickupPrice' ? (value === '' ? null : Number(value)) : value,
      }
      return {
        meetingPoint: updatedMeetingPoints,
        validationErrors: state.validationErrors.length > 0 ? [] : state.validationErrors,
      }
    }),

  setValidationErrors: (errors) => set({ validationErrors: errors }),

  clearValidationErrors: () => set({ validationErrors: [] }),

  resetForm: () =>
    set({
      ...getInitialFormData(),
      validationErrors: [],
    }),

  prefillFormData: (data) =>
    set((state) => ({
      ...state,
      ...data,
      validationErrors: [],
    })),
}))
