export interface CreditCardInfo {
    cardNumber: string;
    cardHolderName: string;
    expiryDate: string; // MM/YY
    cvv: string;
}

export interface ChildInfo {
    type: 'child';
    age: number;
}

export interface BookingPayload {
    BookReservation: any; // We can make this more specific if needed
}

export interface PrecheckResponse {
    status: string | boolean;
    statusCode: number;
    body?: any;
    message?: string;
}

export interface CommitResponse {
    status: string | boolean;
    statusCode: number;
    body?: any;
    message?: string;
    body?: {
        confirmationNumber?: string;
        reservationId?: string;
        [key: string]: any;
    };
    dbError?: string;
}

export interface BookingPayload {
    BookReservation: BookingReservation;
}
