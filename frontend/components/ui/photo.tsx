import Image from "next/image";

type Props = { src?: string | null; alt: string; className?: string; sizes?: string };

// A vehicle photo that fills its box. Without a photo it shows a small car.
export function Photo({ src, alt, className = "", sizes = "400px" }: Props) {
  return (
    <div className={`relative overflow-hidden bg-mist ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <CarIcon className="absolute inset-0 m-auto h-2/5 max-h-24 w-2/5 max-w-24 text-ocean" />
      )}
    </div>
  );
}

export function CarIcon({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 16v-3l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v3z" />
      <path d="M3 13h18" />
      <circle cx="7.5" cy="16.5" r="1.8" />
      <circle cx="16.5" cy="16.5" r="1.8" />
    </svg>
  );
}
