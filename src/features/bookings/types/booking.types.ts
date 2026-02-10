export interface ChildInfo {
    type: 'child';
    age: number;
}

export interface GuestInfo {
    FirstName: string;
    LastName: string;
    Primary: boolean;
    Email: string;
    Phone: string;
}

export interface CreditCardInfo {
    ExpirationDate: string; // Format: YYYY-MM
    IssuedName: string;
    Number: string;
    TypeIdentifier: 'VISA' | 'MASTERCARD' | 'AMEX' | 'DISCOVER';
}

export interface RoomSelection {
    RoomTypeCode: string;
    NumberOfRooms: number;
    NumberOfAdults: number;
    NumberOfChild: number;
    RoomSelectionKey: string;
    RoomRate: number;
    BoardName: string;
    Guest: GuestInfo[];
    Children?: ChildInfo[];
    SpecialRequests?: Array<{ Code: string }>;
}

export interface BookingReservation {
    ResStatus: number;
    CurrencyCode: string;
    GuaranteeMethod: string;
    GuaranteeType: string;
    checkin: string;
    checkout: string;
    propertyID: string;
    PropertyCode: string;
    BrandCode: string;
    EchoToken: string;
    BookingRate: number;
    Session: string;
    RoomSelection: RoomSelection[];
    CreditCard?: CreditCardInfo;
}

export interface PrecheckResponse {
    status: string | boolean;
    statusCode: number;
    message?: string;
    body?: any;
}

export interface CommitResponse {
    status: string | boolean;
    statusCode: number;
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
