import { useGetData } from '@/common/services/useGetData';
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints';
import { formatDate, formatDateRangeWithDuration, formatDateTime } from '@/common/utils/dateUtils';

export interface BatchLocation {
  _id: string;
  name: string;
  geo?: { address?: string; city?: string; state?: string };
}

/** Host-only batch record from GET .../batch/:batchId/manage (locations populated) */
export interface BatchDetailsApiResponse {
  _id: string;
  title: string;
  tripSlug: string;
  tripLocation?: string;
  startDateTime: string;
  endDateTime: string;
  closeBooking?: string;
  status: string;
  isCompleted?: boolean;
  totalSeats: number;
  totalBookings: number;
  externalBookedSeats?: number;
  availableSeats: number;
  revenue: number;
  addOnPrice?: number;
  meetingPoint: Array<{ _id?: string; location: BatchLocation | null; pickupPrice: number }>;
  dropPoint: Array<BatchLocation | null>;
  pointOfContact?: { name: string; phone: string };
}

export const locationLabel = (loc: BatchLocation | null | undefined) => {
  if (!loc) return 'Deleted location';
  const place = [loc.geo?.city, loc.geo?.state].filter(Boolean).join(', ');
  return place ? `${loc.name} (${place})` : loc.name;
};

export const useBatchDetails = (batchId: string) => {
  const { data, isLoading, error, refetch } = useGetData<BatchDetailsApiResponse>(
    API_ENDPOINTS.TRIPS.GET_BATCH_DETAILS(batchId)
  );

  const batchDetails = data ? {
    id: data._id,
    title: data.title,
    tripSlug: data.tripSlug,
    tripLocation: data.tripLocation ?? '',
    dateRange: formatDateRangeWithDuration(data.startDateTime, data.endDateTime),
    startsAt: formatDateTime(data.startDateTime),
    closeBooking: data.closeBooking ? formatDate(data.closeBooking) : '—',
    status: data.status,
    isCompleted: data.isCompleted ?? false,
    stats: {
      revenue: (data.revenue ?? 0).toLocaleString('en-IN'),
      seatsFilledValue: `${(data.totalBookings ?? 0) + (data.externalBookedSeats ?? 0)}/${data.totalSeats ?? 0}`,
      availableSeats: Math.max(data.availableSeats ?? 0, 0),
    },
    batchInfo: {
      meetingPoint: data.meetingPoint ?? [],
      dropPoint: data.dropPoint ?? [],
      pointOfContact: data.pointOfContact?.name ?? '',
      contactPhone: data.pointOfContact?.phone ?? '',
      addOnPrice: data.addOnPrice ?? 0,
    },
  } : null;

  return {
    batchDetails,
    rawData: data,
    isLoading,
    error,
    refetch,
  };
};
