import { useState, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { Lightbox } from '../ui/lightbox';
import type { GalleryImage } from '@/utils/sanity';
import { urlFor } from '@/utils/image';

interface GalleryGridProps {
  images: (GalleryImage & { artistName?: string })[];
}

const ImageItem = ({
  image,
  index,
  onImageClick,
}: {
  image: GalleryImage & { artistName?: string };
  index: number;
  onImageClick: () => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '100px 0px' });
  const imageUrl = urlFor(image.asset).url();
  if (!imageUrl) return null;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, delay: 0.4 + (index % 4) * 0.2 }}
    >
      <button
        type="button"
        className="group bg-muted relative block h-fit w-full cursor-zoom-in break-inside-avoid overflow-hidden"
        onClick={onImageClick}
        aria-label={image.alt || image.artistName || 'Apri immagine'}
      >
        <img
          src={imageUrl}
          alt={image.alt || ''}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="from-background/80 absolute inset-0 flex flex-col justify-end bg-gradient-to-t to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {image.artistName && <p className="text-sm text-white">{image.artistName}</p>}
        </div>
      </button>
    </motion.div>
  );
};

export function GalleryGrid({ images = [] }: GalleryGridProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const validImages = images.filter((img) => img && img.asset && img._key);

  if (validImages.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">No images available</p>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-7xl columns-2 gap-4 lg:columns-3 [&>div]:mb-4">
        {validImages.map((image, index) => (
          <ImageItem
            key={image._key}
            image={image}
            index={index}
            onImageClick={() => openLightbox(index)}
          />
        ))}
      </div>

      {lightboxOpen && (
        <Lightbox
          images={validImages.map((img) => ({
            url: urlFor(img.asset).url() || '',
            title: img.artistName || '',
          }))}
          currentIndex={currentImageIndex}
          onClose={() => setLightboxOpen(false)}
          onIndexChange={setCurrentImageIndex}
        />
      )}
    </>
  );
}
