export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface BookingSummary {
  id: string;
  tourId: string;
  tourName: string;
  bookingCode: string;
  departureDate: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  statusNote?: string;
  thumbnailUrl: string;
  bookerName: string;
  bookerPhone: string;
  bookerEmail: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  transferContent: string;
}
