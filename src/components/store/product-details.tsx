"use client";

import Image from "next/image";
import { useState } from "react";
import type { DemoProduct } from "@/modules/catalog/application/get-demo-product";
import { formatPrice } from "@/modules/catalog/format-price";

export function ProductDetails({ product }: { product: DemoProduct }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const image = product.images[imageIndex];
  const variant = product.variants[variantIndex];

  return (
    <article className="product">
      <div className="gallery" role="group" aria-label="Fotos del producto">
        <div className="main-image">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            preload={imageIndex === 0}
            sizes="(min-width: 1120px) 548px, (min-width: 780px) 50vw, calc(100vw - 32px)"
          />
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
              <Image src={photo.src} alt="" width={72} height={64} />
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
          <legend>Capacidad</legend>
          <div className="variant-options">
            {product.variants.map((option, index) => (
              <label className="variant-option" key={option.capacity}>
                <input
                  type="radio"
                  name="capacity"
                  value={option.capacity}
                  checked={index === variantIndex}
                  onChange={() => setVariantIndex(index)}
                />
                <span>{option.capacity}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="demo-action">
          <button type="button" disabled aria-describedby="demo-message">Añadir al carrito</button>
          <p id="demo-message">Producto ficticio. Las compras están deshabilitadas en esta demo.</p>
        </div>
      </div>
    </article>
  );
}
