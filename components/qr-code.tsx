"use client"

import { useEffect, useRef } from "react"
import QRCodeStyling from "qr-code-styling"

interface QRCodeProps {
  value: string
  size?: number
}

export default function QRCodeComponent({ value, size = 200 }: QRCodeProps) {
  const ref = useRef<HTMLDivElement>(null)
  const qrCodeRef = useRef<QRCodeStyling | null>(null)

  useEffect(() => {
    if (!ref.current) return

    if (!qrCodeRef.current) {
      qrCodeRef.current = new QRCodeStyling({
        width: size,
        height: size,
        data: value,
        dotsOptions: {
          color: "#dc2626",
          type: "rounded",
        },
        backgroundOptions: {
          color: "#ffffff",
        },
        cornersSquareOptions: {
          color: "#dc2626",
          type: "extra-rounded",
        },
        cornersDotOptions: {
          color: "#dc2626",
          type: "dot",
        },
      })

      qrCodeRef.current.append(ref.current)
    } else {
      qrCodeRef.current.update({
        data: value,
        width: size,
        height: size,
      })
    }
  }, [value, size])

  return <div ref={ref} />
}
