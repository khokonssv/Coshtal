export type PropertyOption = 'Unit A' | 'Unit B';

export type GuestType =
  | 'Business Traveler'
  | 'Relocation'
  | 'Insurance Housing'
  | 'Family'
  | 'Other';

export type QuoteStatus =
  | 'Ready to Send'
  | 'Pending Owner Approval'
  | 'Rejected'
  | 'Error';

export interface QuoteRequestInput {
  property: PropertyOption | '';
  checkInDate: string;
  checkOutDate: string;
  fullName: string;
  email: string;
  guestType: GuestType | '';
  notes: string;
}

export interface QuoteFormErrors {
  property?: string;
  checkInDate?: string;
  checkOutDate?: string;
  fullName?: string;
  email?: string;
  guestType?: string;
}

export interface QuoteResult {
  guestName: string;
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
