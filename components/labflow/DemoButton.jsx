'use client'

import { Play, X } from 'lucide-react'
import { useRef, useState } from 'react'

export default function DemoButton() {
  const dialog = useRef(null)
  const [playing, setPlaying] = useState(false)

  return (
    <>
      <button
        type="button"
        className="btn lf-watch"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current.showModal()
          setPlaying(true)
        }}>
        <Play size={16} fill="currentColor" aria-hidden /> Watch demo
        <span>1:51</span>
      </button>
      <dialog
        ref={dialog}
        className="lf-demo"
        aria-label="Tree-Eqs product walkthrough"
        onClose={() => setPlaying(false)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close()
        }}>
        <div>
          <div className="lf-demo-bar">
            Tree-Eqs demo
            <button type="button" aria-label="Close demo" onClick={() => dialog.current.close()}>
              <X size={22} />
            </button>
          </div>
          {playing && (
            <video
              autoPlay
              controls
              playsInline
              muted
              src="/images/tree-eqs-demo.mp4"
              aria-label="Tree-Eqs creates and runs a converter test using three instruments">
              <track kind="captions" src="/images/tree-eqs-demo.vtt" srcLang="en" label="English" />
            </video>
          )}
        </div>
      </dialog>
    </>
  )
}
