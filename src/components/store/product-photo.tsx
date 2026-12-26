import Image from "next/image";
import type { Photo } from "@/modules/catalog/application/product-view";

export function ProductPhoto({ photo, sizes, primary = false }: { photo: Photo; sizes: string; primary?: boolean }) {
  return (
    <picture className="absolute inset-0">
      {photo.smallSrc && <source media="(max-width: 500px)" srcSet={photo.smallSrc} />}
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" unoptimized={Boolean(photo.smallSrc)}
        preload={primary && !photo.smallSrc} loading={primary && photo.smallSrc ? "eager" : undefined} />
    </picture>
  );
}
