
export interface BookingPayload {
    BookReservation: any;
}

export interface PrecheckResponse {
    status: string;
    statusCode: number;
    body: any;
    message?: string;
}

export interface CommitResponse {
    status: string;
    statusCode: number;
    body: any;
    message?: string;
    dbError?: string;
}

export interface CreditCardInfo {
    Number: string;
    Holder: string;
    CVC: string;
    ExpiryDate: string;
}

export interface ChildInfo {
    type: string;
    age: number;
}
