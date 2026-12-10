"use client";

import { useMemo } from 'react'
import { keepPreviousData } from '@tanstack/react-query'
import { useGetData } from '../services/useGetData'
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints'
import { BookingResponse, Booking, UseGetAllBookingsReturn } from '@/app/dashboard/bookings/types'

export const useGetAllBookings = (page: number, limit: number, tripId?: string, batchId?: string): UseGetAllBookingsReturn => {
  const { data: bookingsResponse, isLoading, isPlaceholderData, error } = useGetData<{
    data: BookingResponse[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>(
    API_ENDPOINTS.BOOKINGS.GET_HOST_BOOKINGS(page, limit, tripId, batchId),
    // Keep the current page on screen while the next one loads
    { placeholderData: keepPreviousData }
  )

  const bookings: Booking[] = useMemo(() => {
    if (!bookingsResponse?.data) return []

    return bookingsResponse.data.map((booking) => ({
      id: booking._id.slice(-10),
      guestName: booking.fullName || 'Guest',
      guestInitial: (booking.fullName || 'G').charAt(0).toUpperCase(),
      destination: booking.destination,
      guests: booking.numberOfPeople,
      status: booking.status,
      bookingDate: new Date(booking.updatedAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }),
      tripId: booking.tripId,
      batchId: booking.batchId,
      tripTitle: booking.tripTitle,
      startDate: booking.startDate,
      endDate: booking.endDate,
    }))
  }, [bookingsResponse])

  return {
    bookings,
    total: bookingsResponse?.total || 0,
    page: bookingsResponse?.page || page,
    limit: bookingsResponse?.limit || limit,
    totalPages: bookingsResponse?.totalPages || 0,
    isLoading,
    isFetchingPage: isPlaceholderData,
    error,
  }
}