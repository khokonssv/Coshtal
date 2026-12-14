export type PropertyOption =
  | 'Unit A'
  | 'Unit B'
  | 'The Harbor Timber Loft'
  | 'Olive Terrace Garden Suite'
  | 'Mariners Point Townhouse'
  | 'Cedar Ridge Corner Suite'
  | 'Pacific Heights Study Flat'
  | 'Crescent Bay Overlook';

export type GuestType =
  | 'Business Traveler'
  | 'Travel Nurse'
  | 'Relocation'
  | 'Insurance Housing'
  | 'Family'
  | 'Other';

export type QuoteStatus =
  | 'Email Sent'
  | 'Ready to Send'
  | 'Pending Owner Approval'
  | 'Rejected'
  | 'Error';

export interface QuoteRequestInput {
  property: PropertyOption | '';
  propertyName?: string;
  propertySlug?: string;
  checkInDate: string;
  checkOutDate: string;
  fullName: string;
  email: string;
  phone: string;
  guestType: GuestType | '';
  notes: string;
}

export interface QuoteFormErrors {
  property?: string;
  checkInDate?: string;
  checkOutDate?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  guestType?: string;
}

export interface QuoteResult {
  guestName: string;
  guestEmail?: string | null;
  guestPhone?: string | null;
  guestType?: string | null;
  property: string;
  checkInDate: string;
  checkOutDate: string;
  totalNights: number | null;
  monthlyRate: number | null;
  estimatedTotal: number | null;
  cleaningFee: number | null;
  deposit: number | null;
  status: QuoteStatus;
  discountInfo?: string | null;
  exceptionReason?: string | null;
  processedAt?: string | null;
}

export type QuoteSubmissionResponse =
  | {
      ok: true;
      quote: QuoteResult;
      approvalRequestId?: string;
    }
  | {
      ok: false;
      userMessage: string;
    };

export type QuoteApprovalPollResponse =
  | {
      state: 'pending';
    }
  | {
      state: 'resolved';
      quote: QuoteResult;
    }
  | {
      state: 'error';
      userMessage: string;
    };
