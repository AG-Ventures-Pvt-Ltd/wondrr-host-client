'use client'

import React, { useEffect, useState } from 'react'
import { Autocomplete, Checkbox, TextField, createFilterOptions } from '@mui/material'
import { Label } from '@/common/ui/label'
import { MapPin, User, Phone, Users, Plus, Pencil, IndianRupee, X } from 'lucide-react'
import CustomInput from '@/common/components/composites/CustomInput'
import Button from '@/common/components/atoms/Button'
import LocationPickerModal, {
  type LocationPickerLocation,
} from '@/common/components/modals/LocationPickerModal'
import { useBatchFormStore } from '../store'
import { useTripBatchResources } from '../hooks'
import { useParams } from 'next/navigation'
import { SavedLocation } from '../types'

const placeLabel = (loc: SavedLocation) => [loc.geo?.city, loc.geo?.state].filter(Boolean).join(', ')

// Search matches city/state too, not just the location name
const filterLocations = createFilterOptions<SavedLocation>({
  stringify: (loc) => `${loc.name} ${placeLabel(loc)}`,
})

/** Searchable multi-select dropdown of saved locations, with checkboxes and an edit pencil per option. */
const LocationMultiSelect: React.FC<{
  options: SavedLocation[]
  value: SavedLocation[]
  onChange: (value: SavedLocation[]) => void
  onEdit: (loc: SavedLocation) => void
  placeholder: string
  loading: boolean
  showChips?: boolean
}> = ({ options, value, onChange, onEdit, placeholder, loading, showChips = true }) => (
  <Autocomplete
    multiple
    disableCloseOnSelect
    size="small"
    options={options}
    value={value}
    loading={loading}
    onChange={(_, next) => onChange(next)}
    getOptionLabel={(loc) => loc.name}
    isOptionEqualToValue={(a, b) => a._id === b._id}
    filterOptions={filterLocations}
    noOptionsText="No saved locations match. Use “Add Location” to create one."
    {...(showChips ? {} : { renderValue: () => null })}
    renderOption={(props, loc, { selected }) => {
      const { key, ...optionProps } = props
      return (
        <li key={key} {...optionProps} className={`${optionProps.className ?? ''} flex! items-center gap-1`}>
          <Checkbox size="small" checked={selected} sx={{ p: 0.5 }} />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-neutral-900 truncate">{loc.name}</p>
            {placeLabel(loc) && <p className="text-xs text-neutral-500 truncate">{placeLabel(loc)}</p>}
          </div>
          <button
            type="button"
            title="Edit location"
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onEdit(loc)
            }}
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </li>
      )
    }}
    renderInput={(params) => (
      <TextField
        {...params}
        placeholder={value.length && !showChips ? `${value.length} selected. Search to add more` : placeholder}
      />
    )}
  />
)

const BatchBasicInfoStep: React.FC = () => {
  const params = useParams()
  const tripSlug = params?.id as string

  const {
    startDateTime,
    endDateTime,
    meetingPoint,
    dropPoint,
    pointOfContact,
    totalSeats,
    addOnPrice,
    closeBooking,
    updateField,
    updatePointOfContact,
    updateMeetingPoint,
  } = useBatchFormStore()

  const { locations, totalDays, isLoading: loadingResources, refetch } =
    useTripBatchResources(tripSlug)

  const [locationModalOpen, setLocationModalOpen] = useState(false)
  const [lockCategory, setLockCategory] = useState(false)
  const [editingLocation, setEditingLocation] = useState<LocationPickerLocation | null>(null)
  const [modalDefaultCategory, setModalDefaultCategory] = useState<string>('meeting_point')

  const openAddModal = (category: string) => {
    setLockCategory(true)
    setEditingLocation(null)
    setModalDefaultCategory(category)
    setLocationModalOpen(true)
  }

  const openEditModal = (loc: SavedLocation) => {
    setLockCategory(false)
    setEditingLocation(loc as LocationPickerLocation)
    setModalDefaultCategory(loc.category)
    setLocationModalOpen(true)
  }

  const handleLocationSaved = (saved: LocationPickerLocation) => {
    refetch()
    // Newly created location: select it straight away
    if (editingLocation) return
    if (saved.category === 'meeting_point') {
      updateField('meetingPoint', [...meetingPoint, { location: saved._id, pickupPrice: null }])
    } else if (saved.category === 'drop_point') {
      updateField('dropPoint', [...dropPoint, saved._id])
    }
  }

  // Keep entered pickup prices for points that stay selected
  const setMeetingLocations = (selected: SavedLocation[]) =>
    updateField(
      'meetingPoint',
      selected.map((loc) => meetingPoint.find((p) => p.location === loc._id) ?? { location: loc._id, pickupPrice: null })
    )

  // Auto-fill endDateTime when startDateTime changes and totalDays is known
  useEffect(() => {
    if (startDateTime && totalDays > 0) {
      // startDateTime from datetime-local is "YYYY-MM-DDTHH:MM" in IST
      const startIST = new Date(startDateTime + ':00+05:30')
      if (!isNaN(startIST.getTime())) {
        const end = new Date(startIST.getTime() + (totalDays - 1) * 24 * 60 * 60 * 1000)
        const endStr = end.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
        if (!endDateTime || endDateTime <= startDateTime.split('T')[0]) {
          updateField('endDateTime', endStr)
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDateTime, totalDays])

  const now = new Date()
  const todayStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

  // Stop bookings may be any day up to and including the trip start date
  const closeBookingMax = startDateTime ? startDateTime.split('T')[0] : ''

  const meetingPointLocations = locations.filter((l) => l.category === 'meeting_point')
  const dropPointLocations = locations.filter((l) => l.category === 'drop_point')
  const byId = (id: string) => locations.find((l) => l._id === id)
  const selectedMeeting = meetingPoint.flatMap((p) => (byId(p.location) ? [byId(p.location)!] : []))
  const selectedDrops = dropPoint.flatMap((id) => (byId(id) ? [byId(id)!] : []))

  return (
    <div className="space-y-6">
      {/* Start Date and Time Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDateTime" className="text-sm flex items-center gap-2">
            📅 Start Date & Time
          </Label>
          <CustomInput
            id="startDateTime"
            type="datetime-local"
            value={startDateTime}
            onChange={(e) => updateField('startDateTime', e.target.value)}
            variant="input"
            min={`${todayStr}T00:00`}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDateTime" className="text-sm flex items-center gap-2">
            📅 End Date
            {totalDays > 0 && (
              <span className="text-xs text-blue-600 font-normal ml-1">
                (auto-filled from {totalDays}-day itinerary)
              </span>
            )}
          </Label>
          <CustomInput
            id="endDateTime"
            type="date"
            value={endDateTime}
            onChange={(e) => updateField('endDateTime', e.target.value)}
            variant="input"
            min={startDateTime ? startDateTime.split('T')[0] : todayStr}
            required
          />
        </div>
      </div>

      {/* Meeting Points */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm flex items-center gap-2">
            <MapPin className="w-4 h-4 text-neutral-400" />
            Meeting Points
          </Label>
          <Button onClick={() => openAddModal('meeting_point')} variant="outlined" className="text-xs">
            <Plus className="w-4 h-4 mr-1" />
            Add Location
          </Button>
        </div>

        <LocationMultiSelect
          options={meetingPointLocations}
          value={selectedMeeting}
          onChange={setMeetingLocations}
          onEdit={openEditModal}
          placeholder="Search and select meeting points"
          loading={loadingResources}
          showChips={false}
        />

        {meetingPoint.length > 0 && (
          <div className="border rounded-lg divide-y bg-white">
            <div className="grid grid-cols-[1fr_9rem_2rem] gap-3 px-3 py-2 text-xs text-neutral-500 bg-neutral-50 rounded-t-lg">
              <span>Location</span>
              <span>Pickup price (₹)</span>
              <span />
            </div>
            {meetingPoint.map((point, index) => {
              const loc = byId(point.location)
              return (
                <div key={point.location || index} className="grid grid-cols-[1fr_9rem_2rem] gap-3 items-center px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm text-neutral-900 truncate">
                      {loc?.name ?? (loadingResources ? 'Loading…' : 'Location not found')}
                    </p>
                    {loc && placeLabel(loc) && <p className="text-xs text-neutral-500 truncate">{placeLabel(loc)}</p>}
                  </div>
                  <CustomInput
                    id={`meetingPoint-pickupPrice-${index}`}
                    type="number"
                    placeholder="0 for free"
                    value={point.pickupPrice === null ? '' : point.pickupPrice}
                    onChange={(e) => updateMeetingPoint(index, 'pickupPrice', e.target.value)}
                    variant="input"
                    min={0}
                    step={100}
                    required
                  />
                  <button
                    type="button"
                    title="Remove meeting point"
                    onClick={() => updateField('meetingPoint', meetingPoint.filter((_, i) => i !== index))}
                    className="p-1 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Pick every place participants can be picked up from, then set a pickup price for each
        </p>
      </div>

      {/* Drop Points */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm flex items-center gap-2">
            <MapPin className="w-4 h-4 text-neutral-400" />
            Drop Points
          </Label>
          <Button onClick={() => openAddModal('drop_point')} variant="outlined" className="text-xs">
            <Plus className="w-4 h-4 mr-1" />
            Add Location
          </Button>
        </div>

        <LocationMultiSelect
          options={dropPointLocations}
          value={selectedDrops}
          onChange={(selected) => updateField('dropPoint', selected.map((l) => l._id))}
          onEdit={openEditModal}
          placeholder="Search and select drop points"
          loading={loadingResources}
        />

        <p className="text-xs text-muted-foreground">Select drop-off locations for this batch</p>
      </div>

      {/* Close Booking Date */}
      <div className="space-y-2">
        <Label htmlFor="closeBooking" className="text-sm flex items-center gap-2">
          Stop Bookings Date
        </Label>
        <CustomInput
          id="closeBooking"
          type="date"
          value={closeBooking}
          onChange={(e) => updateField('closeBooking', e.target.value)}
          variant="input"
          max={closeBookingMax}
          required
        />
        <p className="text-xs text-muted-foreground">
          Bookings close at the start of this day. Pick any date up to the trip start date.
        </p>
      </div>

      {/* Point of Contact */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-neutral-400" />
          <h3 className="text-sm font-medium text-neutral-700">Point of Contact</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pointOfContactName" className="text-sm">
              Name
            </Label>
            <CustomInput
              id="pointOfContactName"
              placeholder="e.g., Rajesh Kumar"
              value={pointOfContact.name}
              onChange={(e) => updatePointOfContact('name', e.target.value)}
              variant="input"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pointOfContactPhone" className="text-sm flex items-center gap-2">
              <Phone className="w-4 h-4 text-neutral-400" />
              Phone Number
            </Label>
            <CustomInput
              id="pointOfContactPhone"
              type="tel"
              placeholder="e.g., 9876543210"
              value={pointOfContact.phone}
              onChange={(e) => updatePointOfContact('phone', e.target.value.replace(/\D/g, ''))}
              variant="input"
              maxLength={10}
              required
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Contact details for the person participants can reach for this batch
        </p>
      </div>

      {/* Total Seats */}
      <div className="space-y-2">
        <Label htmlFor="totalSeats" className="text-sm flex items-center gap-2">
          <Users className="w-4 h-4 text-neutral-400" />
          Total Batch Capacity
        </Label>
        <CustomInput
          id="totalSeats"
          type="number"
          placeholder="e.g., 20"
          value={totalSeats === null ? '' : totalSeats}
          onChange={(e) => updateField('totalSeats', e.target.value ? Number(e.target.value) : null)}
          variant="input"
          min={1}
          required
        />
        <p className="text-xs text-muted-foreground">
          Total number of available seats for this batch
        </p>
      </div>

      {/* Batch Add-on Price */}
      <div className="space-y-2">
        <Label htmlFor="addOnPrice" className="text-sm flex items-center gap-2">
          <IndianRupee className="w-4 h-4 text-neutral-400" />
          Batch Add-on Price (per person)
        </Label>
        <CustomInput
          id="addOnPrice"
          type="number"
          placeholder="e.g., 500 (leave empty for none)"
          value={addOnPrice === null ? '' : addOnPrice}
          onChange={(e) => updateField('addOnPrice', e.target.value ? Number(e.target.value) : null)}
          variant="input"
          min={0}
        />
        <p className="text-xs text-muted-foreground">
          Added to every pricing tier for this date only, e.g. peak weekends or festivals. Travellers see it under the date and in the tier price.
        </p>
      </div>

      {/* Location Picker Modal */}
      <LocationPickerModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSaved={handleLocationSaved}
        editingLocation={editingLocation}
        defaultCategory={modalDefaultCategory}
        lockCategory={lockCategory}
      />
    </div>
  )
}

export default BatchBasicInfoStep
