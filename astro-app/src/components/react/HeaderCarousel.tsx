import { useEffect, useState } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import Fade from 'embla-carousel-fade';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';

const AUTOPLAY_DELAY_MS = 6000;

const images = [
  { url: '/studio-1.webp', alt: 'Lo studio Anima Noire Tattoo Atelier' },
  { url: '/studio-2.webp', alt: 'Lo studio Anima Noire Tattoo Atelier' },
];

function preload(url: string) {
  return new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = url;
  });
}

export default function HeaderCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    Promise.all(images.map((image) => preload(image.url)))
      .then(() => setImagesLoaded(true))
      .catch((error) => console.error('Error loading carousel images:', error));
  }, []);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  return (
    <div className="relative h-full">
      {imagesLoaded && (
        <Carousel
          opts={{ loop: true }}
          plugins={[Autoplay({ delay: AUTOPLAY_DELAY_MS }), Fade()]}
          setApi={setApi}
          className="h-full"
        >
          <CarouselContent className="h-full">
            {images.map((image) => (
              <CarouselItem key={image.url}>
                <img src={image.url} alt={image.alt} className="h-full w-full object-cover" />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}

      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-6">
        {images.map((image, index) => (
          <button
            key={image.url}
            type="button"
            onClick={() => api?.scrollTo(index)}
            className={cn(
              'size-4 rounded-full transition-all',
              current === index ? 'scale-125 bg-white' : 'bg-white/50 hover:bg-white/75'
            )}
            aria-label={`Vai alla slide ${index + 1}`}
            aria-current={current === index}
          />
        ))}
      </div>
    </div>
  );
}
