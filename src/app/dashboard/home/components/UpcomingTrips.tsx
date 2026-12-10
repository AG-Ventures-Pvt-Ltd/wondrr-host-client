import React from 'react';
import Card from '@/common/components/composites/Card';
import { Calendar, ArrowRight } from 'lucide-react';
import { formatDateRangeWithDuration } from '@/common/utils/dateUtils';
import { useRouter } from 'next/navigation';

interface UpcomingTrip {
  _id: string;
  tripSlug: string;
  title: string;
  startDate: string;
  endDate: string;
  totalBookings: number;
  totalSeats: number;
  status: string;
}

interface UpcomingTripsProps {
  trips: UpcomingTrip[];
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  available: { label: 'Available', className: 'text-success bg-success-bg' },
  'filling-fast': { label: 'Filling Fast', className: 'text-warning bg-warning-bg' },
  'sold-out': { label: 'Sold Out', className: 'text-red-700 bg-red-50' },
  closed: { label: 'Bookings Closed', className: 'text-neutral-600 bg-neutral-100' },
};

const UpcomingTrips: React.FC<UpcomingTripsProps> = ({ trips }) => {
  const router = useRouter();

  return (
    <Card className={'flex-2'}>
      <div className='flex justify-between mb-6'>
        <h2 className='text-xl'>Upcoming Trips</h2>
        <span 
          className='flex items-center gap-2 text-primary cursor-pointer'
          onClick={() => router.push('/dashboard/trips')}
        >
          View All
          <ArrowRight size={20} />
        </span>
      </div>
      {trips.length === 0 && (
        <p className='text-sm text-subtext'>No upcoming batches. Add a batch to a trip to see it here.</p>
      )}
      {trips.map((item) => {
        const badge = STATUS_BADGE[item.status] ?? STATUS_BADGE.available;
        return (
          <Card
            key={item._id}
            className={'mt-4 p-4! cursor-pointer hover:shadow-md transition-shadow'}
            onClick={() => router.push(`/dashboard/trips/${item.tripSlug}/batch/${item._id}`)}
          >
            <div className='flex justify-between'>
              <div className='flex gap-4'>
                <Calendar className='text-primary bg-primary-bg p-3 rounded-2xl' size={48} />
                <div>
                  <h2>{item.title}</h2>
                  <p className='mt-1 text-sm text-subtext'>{formatDateRangeWithDuration(item.startDate, item.endDate)}</p>
                </div>
              </div>
              <div className='flex gap-6 items-center'>
                <p className='text-center'>
                  {item.totalBookings} / {item.totalSeats}<br />
                  <span className='text-subtext text-sm'>seats</span>
                </p>
                <span className={`text-sm p-2 rounded-lg ${badge.className}`}>{badge.label}</span>
              </div>
            </div>
          </Card>
        );
      })}
    </Card>
  );
};

export default UpcomingTrips;
