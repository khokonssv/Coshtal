import type { PropertyOption } from './quote';

export type BedroomCategory = 'Studio' | '1 Bed' | '2 Beds' | '3 Beds';

export type NeighborhoodName =
  | 'Marina District'
  | 'Pacific Heights'
  | 'Harborview'
  | 'Cedar Ridge'
  | 'North Beach';

export interface ArchitecturalRoomZone {
  label: string;
  dimensions: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PropertyListing {
  slug: string;
  name: string;
  shortLabel: string;
  n8nUnit: PropertyOption;
  neighborhood: NeighborhoodName;
  addressArea: string;
  bedroomCategory: BedroomCategory;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  maxGuests: number;
  minimumNights: number;
  subtitle: string;
  summary: string;
  description: string;
  workspaceNote: string;
  neighborhoodNote: string;
  parking: string;
  petPolicy: string;
  orientation: string;
  featured: boolean;
  primaryImageSrc?: string;
  primaryImageAlt: string;
  galleryImages: ReadonlyArray<{
    src: string;
    alt: string;
    caption: string;
  }>;
  architecturalPlan: {
    scaleLabel: string;
    exposure: string;
    zones: ReadonlyArray<ArchitecturalRoomZone>;
  };
  amenities: ReadonlyArray<string>;
  includedServices: ReadonlyArray<string>;
}
