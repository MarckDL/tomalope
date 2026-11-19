"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductView } from "@/modules/catalog/application/product-view";
import { ProductPhoto } from "./product-photo";
import { formatPrice } from "@/modules/catalog/format-price";

export function ProductDetails({ product, demo = false }: { product: ProductView; demo?: boolean }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const image = product.images[imageIndex];
  const variant = product.variants[variantIndex];

  return (
    <article className="product">
      <div className="gallery" role="group" aria-label="Fotos del producto">
        <div className="main-image">
          {image && <ProductPhoto photo={image} primary={imageIndex === 0}
            sizes="(min-width: 1120px) 548px, (min-width: 780px) 50vw, calc(100vw - 32px)" />}
        </div>
        <div className="gallery-controls">
          {product.images.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              className="thumbnail"
              aria-label={photo.label}
              aria-pressed={imageIndex === index}
              onClick={() => setImageIndex(index)}
            >
              <Image src={photo.smallSrc ?? photo.src} alt="" width={72} height={64} unoptimized={Boolean(photo.smallSrc)} />
            </button>
          ))}
        </div>
      </div>
      <div className="product-info">
        <p className="category">{product.category}</p>
        <h1>{product.name}</h1>
        <div className="product-summary" role="status">
          <p className="price">{formatPrice(variant.priceInCents)}</p>
          <p className={variant.available ? "availability" : "availability unavailable"}>
            <span className="status-dot" aria-hidden="true" />
            {variant.available ? "Disponible" : "Agotado"}
          </p>
        </div>
        <p className="description">{product.description}</p>
        <fieldset>
          <legend>{demo ? "Capacidad" : "Variante"}</legend>
          <div className="variant-options">
            {product.variants.map((option, index) => (
              <label className="variant-option" key={option.label}>
                <input
                  type="radio"
                  name="variant"
                  value={option.label}
                  checked={index === variantIndex}
                  onChange={() => setVariantIndex(index)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {demo && <div className="demo-action">
          <button type="button" disabled aria-describedby="demo-message">Añadir al carrito</button>
          <p id="demo-message">Producto ficticio. Las compras están deshabilitadas en esta demo.</p>
        </div>}
      </div>
    </article>
  );
}
