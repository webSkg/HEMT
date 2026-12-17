"use client";

import { useEffect, useRef, useState } from "react";

const PAGE_SIZE = 9;
const ALL_CAUSES = "all";
const NO_CAUSE = "none";

type GalleryItem = {
  id: string;
  title: string | null;
  url: string;
  thumbnailUrl: string | null;
  altText: string | null;
  type: string;
  cause: { title: string } | null;
  galleryTitle: string;
  galleryDescription: string | null;
};

export default function PublicGalleryGrid({
  items,
}: {
  items: GalleryItem[];
}) {
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [selectedCause, setSelectedCause] = useState(ALL_CAUSES);
  const [currentPage, setCurrentPage] = useState(1);
  const galleryTopRef = useRef<HTMLDivElement>(null);

  const causes = Array.from(
    new Set(items.flatMap((item) => (item.cause?.title ? [item.cause.title] : []))),
  ).sort((first, second) => first.localeCompare(second));
  const hasUnassignedCause = items.some((item) => !item.cause?.title);
  const filteredItems = items.filter((item) => {
    if (selectedCause === ALL_CAUSES) return true;
    if (selectedCause === NO_CAUSE) return !item.cause?.title;
    return item.cause?.title === selectedCause;
  });
  const totalPages = Math.ceil(filteredItems.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleItems = filteredItems.slice(startIndex, startIndex + PAGE_SIZE);
  const visiblePages = Array.from(
    new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]),
  )
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((first, second) => first - second);

  function goToPage(page: number) {
    setCurrentPage(page);
    galleryTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    if (!selectedImage) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedImage(null);
    }

    document.addEventListener("keydown", closeOnEscape);
    document.documentElement.classList.add("gallery-lightbox-open");
    document.body.classList.add("gallery-lightbox-open");
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.documentElement.classList.remove("gallery-lightbox-open");
      document.body.classList.remove("gallery-lightbox-open");
    };
  }, [selectedImage]);

  return (
    <>
      <div className="gallery-browser-toolbar" ref={galleryTopRef}>
        <label className="gallery-cause-filter">
          <span>Filter by cause</span>
          <select
            value={selectedCause}
            onChange={(event) => {
              setSelectedCause(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value={ALL_CAUSES}>All causes</option>
            {causes.map((cause) => (
              <option value={cause} key={cause}>
                {cause}
              </option>
            ))}
            {hasUnassignedCause && (
              <option value={NO_CAUSE}>Other / no specific cause</option>
            )}
          </select>
        </label>
        <p className="gallery-results-count" aria-live="polite">
          {filteredItems.length > 0
            ? `Showing ${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, filteredItems.length)} of ${filteredItems.length} photos`
            : "No photos found for this cause"}
        </p>
      </div>

      <div className="gallery-public-grid">
        {visibleItems.map((item) => {
          const alt = item.altText || item.title || "HEMT gallery";

          return (
            <article className="gallery-public-card" key={item.id}>
              {item.url && (
                <div className="gallery-public-image">
                  {item.type === "VIDEO" ? (
                    <video src={item.url} controls />
                  ) : (
                    <button
                      type="button"
                      className="gallery-image-trigger"
                      onClick={() => setSelectedImage(item)}
                      aria-label={`View full image: ${alt}`}
                    >
                      <img src={item.thumbnailUrl || item.url} alt={alt} />
                      <span className="gallery-image-hint" aria-hidden="true">
                        View photo
                      </span>
                    </button>
                  )}
                </div>
              )}
              <div className="gallery-public-copy">
                <p>{item.cause?.title || item.galleryTitle}</p>
                <h3>{item.title || "HEMT activity"}</h3>
                {item.galleryDescription && <span>{item.galleryDescription}</span>}
              </div>
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <nav className="gallery-pagination" aria-label="Gallery pages">
          <button
            type="button"
            className="gallery-page-button gallery-page-previous"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <div className="gallery-page-numbers">
            {visiblePages.map((page, index) => (
              <span className="gallery-page-slot" key={page}>
                {index > 0 && page - visiblePages[index - 1] > 1 && (
                  <span className="gallery-page-ellipsis" aria-hidden="true">
                    …
                  </span>
                )}
                <button
                  type="button"
                  className={`gallery-page-button${page === currentPage ? " active" : ""}`}
                  onClick={() => goToPage(page)}
                  aria-label={`Go to gallery page ${page}`}
                  aria-current={page === currentPage ? "page" : undefined}
                >
                  {page}
                </button>
              </span>
            ))}
          </div>
          <button
            type="button"
            className="gallery-page-button gallery-page-next"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </nav>
      )}

      {selectedImage && (
        <div
          className="gallery-lightbox"
          role="presentation"
        >
          <button
            type="button"
            className="gallery-lightbox-backdrop"
            onClick={() => setSelectedImage(null)}
            aria-label="Close full-size photo"
          />
          <div
            className="gallery-lightbox-panel"
            role="dialog"
            aria-modal="true"
            aria-label={selectedImage.title || "Full-size gallery photo"}
          >
            <button
              type="button"
              className="gallery-lightbox-close"
              onClick={() => setSelectedImage(null)}
              aria-label="Close full-size photo"
            >
              <span aria-hidden="true">×</span>
            </button>
            <img
              className="gallery-lightbox-image"
              src={selectedImage.url}
              alt={selectedImage.altText || selectedImage.title || "HEMT gallery"}
            />
            {(selectedImage.title || selectedImage.galleryTitle) && (
              <p className="gallery-lightbox-caption">
                {selectedImage.title || selectedImage.galleryTitle}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
