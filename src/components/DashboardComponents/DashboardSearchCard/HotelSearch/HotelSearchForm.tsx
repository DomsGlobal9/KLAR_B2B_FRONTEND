import React from 'react';
import { Calendar, Search } from 'lucide-react';
import DestinationAutocomplete from '../../../../features/hotels/components/DestinationAutocomplete';
import RoomGuestSelector from '../../../../features/hotels/components/RoomGuestSelector';
// import GroupBookingCheckbox from '../../../../features/hotels/components/GroupBookingCheckbox';
import { handleStartDateChange } from '../utils/dateUtils';
import { DateInput } from '../DateInput';

interface HotelSearchFormProps {
  hotelLocation: string;
  hotelDestinationCode: string;
  checkInDate: string;
  checkOutDate: string;
  hotelRooms: any[];
  isSearching: boolean;
  error: string | null;
  bookForGroup: boolean;
  updateField: (field: string, value: any) => void;
  handleSearch: (bookForGroup: boolean) => void;
  onBookForGroupChange: (value: boolean) => void;
}

export default function HotelSearchForm(props: HotelSearchFormProps) {
  return (
    <>
      {/* <GroupBookingCheckbox
        checked={props.bookForGroup}
        onChange={props.onBookForGroupChange}
      /> */}

      <div className="grid grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <DestinationAutocomplete
            value={props.hotelLocation}
            onChange={(location, code) => {
              props.updateField('hotelLocation', location);
              props.updateField('hotelDestinationCode', code);
            }}
            placeholder="Where are you going?"
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg"
          />
        </div>

        <DateInput
          label="Check-in"
          value={props.checkInDate}
          onChange={(value) => handleStartDateChange(
            value,
            props.checkOutDate,
            (date) => props.updateField('checkInDate', date),
            (date) => props.updateField('checkOutDate', date)
          )}
          minDate={new Date().toISOString().split('T')[0]}
        />

        <DateInput
          label="Check-out"
          value={props.checkOutDate}
          onChange={(value) => props.updateField('checkOutDate', value)}
          minDate={props.checkInDate || new Date().toISOString().split('T')[0]}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Rooms & Guests</label>
          <RoomGuestSelector
            rooms={props.hotelRooms}
            onChange={(rooms) => props.updateField('hotelRooms', rooms)}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => props.handleSearch(props.bookForGroup)}
          disabled={props.isSearching}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {props.isSearching ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Searching...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Search Hotels
            </>
          )}
        </button>
      </div>

      {props.error && (
        <div className="mt-2 text-red-600 text-sm text-right">{props.error}</div>
      )}
    </>
  );
}