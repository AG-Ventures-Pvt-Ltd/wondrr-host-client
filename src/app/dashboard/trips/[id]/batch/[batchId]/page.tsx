'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Card from '@/common/components/composites/Card';
import Button from '@/common/components/atoms/Button';
import { TrendingUp, Users, IndianRupee, MapPin, Share2, Edit, CheckCircle, CalendarX, Clock, Armchair } from 'lucide-react';
import { useBatchDetails, locationLabel } from '../../../hooks/useBatchDetails';
import { useCompleteBatch } from '../../../hooks/useCompleteBatch';
import Loader from '@/common/components/composites/Loader'
import BackButton from '@/common/ui/BackButton';
import ShareTripModal from '../../components/ShareTripModal';

const InfoRow = ({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <div className="flex flex-col gap-2">
    <span className="text-xs text-neutral-500">{label}</span>
    <div className="flex items-start gap-2">
      <span className="mt-0.5">{icon}</span>
      <div className="text-sm text-maintext flex flex-col gap-1">{children}</div>
    </div>
  </div>
);

const BatchDetailsPage = () => {
  const router = useRouter();
  const params = useParams();
  const batchId = params.batchId as string;
  const tripId = params.id as string;
  const [isShareOpen, setIsShareOpen] = useState(false);

  const { batchDetails, isLoading, error, refetch } = useBatchDetails(batchId);
  const { mutate: completeBatch, isPending: isCompleting } = useCompleteBatch({ batchId, onSuccess: refetch });

  if (isLoading) return <Loader />;
  if (error) return <div className="flex justify-center items-center h-full text-red-500">{error.message || 'Error loading batch details'}</div>;
  if (!batchDetails) return <div>No batch data</div>;

  const { batchInfo, stats } = batchDetails;
  const iconCls = 'w-4 h-4 text-neutral-400';

  return (
    <div>
      <BackButton label="Back to Trip Details" to={`/dashboard/trips/${tripId}`} />
      <div className="pt-10">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-medium text-maintext">{batchDetails.title || 'Batch Details'}</h1>
            <p className="text-base text-neutral-500">{batchDetails.dateRange}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-green-50 rounded-[10px]">
              <span className="text-xs text-green-700 capitalize">{batchDetails.status.replace('-', ' ')}</span>
            </div>
            {batchDetails.isCompleted && (
              <div className="px-3 py-1.5 bg-blue-50 rounded-[10px] flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-blue-700" />
                <span className="text-xs text-blue-700">Completed</span>
              </div>
            )}
            <Button
              variant="text"
              className="h-10 px-4 bg-white! rounded-2xl shadow-md flex items-center gap-2 hover:bg-gray-50"
              onClick={() => router.push(`/dashboard/trips/${tripId}/batch/${batchId}/edit`)}
            >
              <Edit className="w-4 h-4 text-maintext" />
              <span className="text-sm text-maintext">Edit Batch</span>
            </Button>
          </div>
        </div>
      </div>
      <div className="pt-6">
        <div className="grid grid-cols-3 gap-6">
          <Card className="flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <span className="text-sm text-neutral-500">Revenue</span>
              <div className="w-7 h-7 bg-green-50 rounded-[10px] flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <div className="text-2xl text-maintext tracking-tight">
              <span className='flex items-center'><IndianRupee />{stats.revenue}</span>
            </div>
          </Card>
          <Card className="flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <span className="text-sm text-neutral-500">Seats Filled</span>
              <div className="w-7 h-7 bg-blue-50 rounded-[10px] flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <div className="text-2xl text-maintext tracking-tight">{stats.seatsFilledValue}</div>
          </Card>
          <Card className="flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <span className="text-sm text-neutral-500">Seats Available</span>
              <div className="w-7 h-7 bg-orange-50 rounded-[10px] flex items-center justify-center">
                <Armchair className="w-4 h-4 text-orange-600" />
              </div>
            </div>
            <div className="text-2xl text-maintext tracking-tight">{stats.availableSeats}</div>
          </Card>
        </div>
      </div>
      <div className="pt-6">
        <div className="flex gap-6 items-start">
          <Card className="flex-1 flex flex-col gap-5">
            <h2 className="text-base text-maintext">Batch Information</h2>
            <div className="flex flex-col gap-4">
              <InfoRow label="Starts At" icon={<Clock className={iconCls} />}>
                {batchDetails.startsAt}
              </InfoRow>
              <InfoRow label="Stop Bookings On" icon={<CalendarX className={iconCls} />}>
                {batchDetails.closeBooking}
              </InfoRow>
              <InfoRow label="Meeting Points" icon={<MapPin className={iconCls} />}>
                {batchInfo.meetingPoint.length > 0
                  ? batchInfo.meetingPoint.map((point, idx) => (
                      <span key={idx}>
                        {locationLabel(point.location)}{point.pickupPrice ? ` — ₹${point.pickupPrice.toLocaleString('en-IN')}` : ' — Free pickup'}
                      </span>
                    ))
                  : 'No meeting points set'}
              </InfoRow>
              <InfoRow label="Drop Points" icon={<MapPin className={iconCls} />}>
                {batchInfo.dropPoint.length > 0
                  ? batchInfo.dropPoint.map((dp, idx) => <span key={idx}>{locationLabel(dp)}</span>)
                  : 'No drop points set'}
              </InfoRow>
              <InfoRow label="Batch Add-on Price" icon={<IndianRupee className={iconCls} />}>
                {batchInfo.addOnPrice > 0
                  ? `₹${batchInfo.addOnPrice.toLocaleString('en-IN')} per person, added to every tier`
                  : 'None'}
              </InfoRow>
              <div className="flex flex-col gap-2">
                <span className="text-xs text-neutral-500">Point of Contact</span>
                {batchInfo.pointOfContact ? (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-linear-to-br from-blue-100 to-blue-50 rounded-full flex items-center justify-center">
                      <span className="text-xs text-blue-700">{batchInfo.pointOfContact.charAt(0).toUpperCase()}</span>
                    </div>
                    <span className="text-sm text-maintext">
                      {batchInfo.pointOfContact}{batchInfo.contactPhone ? ` — ${batchInfo.contactPhone}` : ''}
                    </span>
                  </div>
                ) : (
                  <span className="text-sm text-neutral-500">Not set</span>
                )}
              </div>
            </div>
          </Card>
          <Card className="flex-1 flex flex-col gap-4">
            <h2 className="text-base text-maintext">Quick Actions</h2>
            <div className="flex flex-col gap-2">
              <Button
                variant="text"
                className="h-10 px-4 rounded-2xl flex items-center gap-2 hover:bg-gray-50 text-left justify-start"
                onClick={() => router.push(`/dashboard/bookings?tripId=${tripId}&batchId=${batchId}`)}
              >
                <Users className="w-4 h-4 text-neutral-600" />
                <span className="text-sm text-neutral-600">View Bookings</span>
              </Button>
              <Button
                variant="text"
                className="h-10 px-4 rounded-2xl flex items-center gap-2 hover:bg-gray-50 text-left justify-start"
                onClick={() => setIsShareOpen(true)}
              >
                <Share2 className="w-4 h-4 text-neutral-600" />
                <span className="text-sm text-neutral-600">Share Batch</span>
              </Button>
              {!batchDetails.isCompleted && (
                <Button
                  variant="text"
                  className="h-10 px-4 rounded-2xl flex items-center gap-2 hover:bg-gray-50 text-left justify-start"
                  disabled={isCompleting}
                  onClick={() => completeBatch()}
                >
                  <CheckCircle className="w-4 h-4 text-neutral-600" />
                  <span className="text-sm text-neutral-600">{isCompleting ? 'Marking as Completed…' : 'Mark as Completed'}</span>
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
      <ShareTripModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        tripTitle={batchDetails.title}
        tripSlug={batchDetails.tripSlug}
      />
    </div>
  );
};

export default BatchDetailsPage;
