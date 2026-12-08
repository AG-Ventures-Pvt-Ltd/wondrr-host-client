'use client'

import React, { useState } from 'react'
import BatchForm from './components/BatchForm'
import { useBatchFormStore } from './store'

const BatchCreationPage = () => {
  // Fresh form on entry (runs before BatchForm renders), not leftovers from an edit
  useState(() => useBatchFormStore.getState().resetForm())

  return (
    <div className="w-full flex flex-col items-center h-full px-20">
      <BatchForm />
    </div>
  )
}

export default BatchCreationPage
