import Image from "next/image"
import { Vignette } from "@/components/vignette"

/** La photo s'affiche tout de suite ; le cadre 3D la remplace une fois dessiné. */
export function Portrait({ className = "" }: { readonly className?: string }) {
  return (
    <div className={`relative aspect-[7/8] ${className}`}>
      <Vignette name="portrait" className="peer absolute inset-0 z-10 h-full opacity-0 transition-opacity duration-500 data-drawn:opacity-100" />
      <Image
        src="/louis-de-caumont-2026.webp"
        alt="Louis de Caumont"
        width={840}
        height={981}
        preload
        sizes="(max-width: 768px) 60vw, 340px"
        className="absolute inset-x-[11%] top-[8%] w-[78%] rounded-lg transition-opacity duration-500 peer-data-drawn:not-peer-[[hidden]]:opacity-0"
      />
    </div>
  )
}
