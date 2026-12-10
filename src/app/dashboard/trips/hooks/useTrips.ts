import { keepPreviousData } from '@tanstack/react-query';
import { useGetData } from '@/common/services/useGetData';
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints';
import { TripListApiResponse, TripList } from '../types';

interface HostTripsPage {
  trips: TripListApiResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const TRIPS_PAGE_SIZE = 12;

export const useTrips = (page: number) => {
  const { data, isLoading, isPlaceholderData, error, refetch } = useGetData<HostTripsPage>(
    `${API_ENDPOINTS.TRIPS.GET_HOST_TRIPS}?page=${page}&limit=${TRIPS_PAGE_SIZE}`,
    // Keep the current page on screen while the next one loads
    { placeholderData: keepPreviousData }
  );

  const trips: TripList[] = data?.trips.map((trip) => ({
    id: trip._id,
    name: trip.title,
    batches: `${trip.batches} ${trip.batches === 1 ? 'batch' : 'batches'}`,
    slug: trip.slug,
    image: trip.image,
    location: trip.location,
    upcomingBatches: trip.upcomingBatches || 0,
    completedBatches: trip.completedBatches || 0,
    status: trip.status || 'draft',
  })) || [];

  return {
    trips,
    total: data?.total ?? 0,
    totalPages: data?.totalPages ?? 0,
    isLoading,
    isFetchingPage: isPlaceholderData,
    error,
    refetch,
  };
};
