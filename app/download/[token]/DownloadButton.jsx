'use client'
import { useState } from 'react'

/** A plain form, so the download also works before the page's scripts have loaded. */
export default function DownloadButton({ action, quiet }) {
  const [started, setStarted] = useState(false)
  return (
    <form method="post" action={action} onSubmit={() => setStarted(true)}>
      <button type="submit" className={quiet ? 'btn' : 'btn orange'}>
        {quiet ? 'Download the installer anyway' : 'Download for Windows'}
      </button>
      <p className="lf-form-msg ok" role="status">
        {started && 'Your download is starting. You will find the file in your browser’s downloads.'}
      </p>
    </form>
  )
}
