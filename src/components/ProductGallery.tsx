
"use client";

import Image from "next/image";
import { useState } from "react";

type GalleryImage = {
  id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
};

type ProductGalleryProps = {
  images: GalleryImage[];
  productName: string;
};

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const hasImages = images.length > 0;
  const activeImage = images[activeIndex];

  function showPrevious() {
    setActiveIndex((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
  }

  function showNext() {
    setActiveIndex((current) =>
      current === images.length - 1 ? 0 : current + 1
    );
  }

  if (!hasImages) {
    return (
      <div className="relative flex aspect-square flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 text-gray-400">
        <span className="text-6xl">⌘</span>
        <p className="text-sm font-medium">Product image coming soon</p>
      </div>
    );
  }

  return (
    <>
      <div className="w-full">
        {/* Main image */}
        <div className="group relative aspect-square overflow-hidden rounded-2xl border border-gray-100 bg-gray-50">
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="absolute inset-0 z-10 cursor-zoom-in"
            aria-label="Open product image in full screen"
          />

          <Image
            key={activeImage.id}
            src={activeImage.url}
            alt={activeImage.alt_text || productName}
            fill
            priority={activeIndex === 0}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-5 transition-transform duration-300 group-hover:scale-[1.02]"
          />

          {/* Previous image */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous product image"
                className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-xl text-gray-800 shadow-sm transition hover:bg-white"
              >
                &#8249;
              </button>

              {/* Next image */}
              <button
                type="button"
                onClick={showNext}
                aria-label="Next product image"
                className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-xl text-gray-800 shadow-sm transition hover:bg-white"
              >
                &#8250;
              </button>
            </>
          )}

          {/* Image counter */}
          {images.length > 1 && (
            <div className="pointer-events-none absolute bottom-4 right-4 z-20 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white">
              {activeIndex + 1} / {images.length}
            </div>
          )}

          {/* Zoom hint */}
          <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-gray-700 opacity-0 shadow-sm transition group-hover:opacity-100">
            Click to enlarge
          </div>
        </div>

        {/* Thumbnail navigation */}
        {images.length > 1 && (
          <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View product image ${index + 1}`}
                aria-pressed={activeIndex === index}
                className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-gray-50 transition ${
                  activeIndex === index
                    ? "border-[#00B3A4] ring-2 ring-[#00B3A4]/15"
                    : "border-gray-100 hover:border-gray-300"
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.alt_text || `${productName} image ${index + 1}`}
                  fill
                  sizes="120px"
                  className="object-contain p-2"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen image viewer */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image viewer`}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            aria-label="Close full screen image viewer"
            className="absolute right-5 top-5 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25"
          >
            &times;
          </button>

          <div className="relative h-[75vh] w-full max-w-6xl">
            <Image
              key={`fullscreen-${activeImage.id}`}
              src={activeImage.url}
              alt={activeImage.alt_text || productName}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous full screen image"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25 sm:left-8"
              >
                &#8249;
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next full screen image"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25 sm:right-8"
              >
                &#8250;
              </button>

              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white">
                {activeIndex + 1} / {images.length}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
