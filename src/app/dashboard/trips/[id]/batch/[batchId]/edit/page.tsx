'use client'

import React, { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import BatchForm from '../../create/components/BatchForm'
import { useBatchFormStore } from '../../create/store'
import { BatchFormData } from '../../create/types'
import { useBatchDetails, BatchDetailsApiResponse } from '../../../../hooks/useBatchDetails'
import Loader from '@/common/components/composites/Loader'

// UTC ISO → "YYYY-MM-DDTHH:MM" in IST (datetime-local input)
const toISTDateTimeInput = (iso?: string) => {
    if (!iso) return ''
    const date = new Date(iso)
    if (isNaN(date.getTime())) return ''
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false,
    }).formatToParts(date)
    const get = (t: string) => parts.find(p => p.type === t)?.value ?? '00'
    const hh = get('hour') === '24' ? '00' : get('hour') // midnight edge
    return `${get('year')}-${get('month')}-${get('day')}T${hh}:${get('minute')}`
}

// UTC ISO → "YYYY-MM-DD" in IST (date input)
const toISTDateInput = (iso?: string) => {
    if (!iso) return ''
    const date = new Date(iso)
    return isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

const toFormData = (raw: BatchDetailsApiResponse): Partial<BatchFormData> => {
    // Skip references to locations deleted since the batch was saved
    const meetingPoint = (raw.meetingPoint ?? []).flatMap(p =>
        p.location ? [{ location: p.location._id, pickupPrice: p.pickupPrice ?? 0 }] : []
    )
    return {
        startDateTime: toISTDateTimeInput(raw.startDateTime),
        endDateTime: toISTDateInput(raw.endDateTime),
        meetingPoint: meetingPoint.length ? meetingPoint : [{ location: '', pickupPrice: null }],
        dropPoint: (raw.dropPoint ?? []).flatMap(dp => (dp ? [dp._id] : [])),
        pointOfContact: {
            name: raw.pointOfContact?.name ?? '',
            phone: raw.pointOfContact?.phone ?? '',
        },
        totalSeats: raw.totalSeats ?? null,
        addOnPrice: raw.addOnPrice ? raw.addOnPrice : null,
        closeBooking: toISTDateInput(raw.closeBooking),
    }
}

// Mounts only once data is in: prefills the store before BatchForm first renders, so the
// form never flashes defaults and a background refetch can't wipe the host's edits
const EditBatchForm = ({ rawData, tripId, batchId }: { rawData: BatchDetailsApiResponse; tripId: string; batchId: string }) => {
    const router = useRouter()
    useState(() => {
        const store = useBatchFormStore.getState()
        store.resetForm()
        store.prefillFormData(toFormData(rawData))
    })

    return (
        <div className="w-full flex flex-col items-center h-full px-20">
            <BatchForm
                onCancel={() => router.push(`/dashboard/trips/${tripId}/batch/${batchId}`)}
                isEditMode={true}
                batchId={batchId}
                tripId={tripId}
            />
        </div>
    )
}

const EditBatchPage = () => {
    const params = useParams()
    const batchId = params.batchId as string
    const tripId = params.id as string
    const { rawData, isLoading, error } = useBatchDetails(batchId)

    if (error) return <div className="flex justify-center items-center h-full text-red-500">{error.message || 'Error loading batch details'}</div>
    if (isLoading || !rawData) return <Loader />

    return <EditBatchForm rawData={rawData} tripId={tripId} batchId={batchId} />
}

export default EditBatchPage
