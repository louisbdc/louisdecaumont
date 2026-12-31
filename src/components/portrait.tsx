import Image from "next/image"
import { Vignette } from "@/components/vignette"

/** L'image fixe s'affiche tout de suite ; le même iPhone en 3D la remplace une fois dessiné. */
export function Portrait({
  alt = "Portrait de Louis de Caumont sur l'écran d'un iPhone",
  className = "",
}: {
  readonly alt?: string
  readonly className?: string
}) {
  return (
    <div className={`relative aspect-[3/5] ${className}`}>
      <Vignette name="phone" className="peer absolute inset-0 z-10 h-full opacity-0 transition-opacity duration-300 data-drawn:opacity-100" />
      <Image
        src="/portrait-iphone.webp"
        alt={alt}
        width={840}
        height={1400}
        preload
        sizes="(max-width: 768px) 60vw, 340px"
        className="h-full w-full transition-opacity delay-200 duration-300 peer-data-drawn:not-peer-[[hidden]]:opacity-0"
      />
    </div>
  )
}
