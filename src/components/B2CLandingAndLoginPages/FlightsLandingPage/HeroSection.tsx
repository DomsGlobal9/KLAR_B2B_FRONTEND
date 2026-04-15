import React, { useState } from "react";
import {
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  IconButton,
} from "@mui/material";
import {
  FlightTakeoff,
  Hotel,
  DirectionsCar,
  Work,
  Security,
  Search,
  LocationOn,
  CalendarMonth,
  Person,
  // AddCircleOutline,
  // RemoveCircleOutline,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import NavBar from "./NavBar";

export interface FlightSegment {
  from: string;
  to: string;
  departureDate: string;
  returnDate?: string;
}

const HeroSection = () => {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState("return");
  const [segments, setSegments] = useState<FlightSegment[]>([
    { from: "", to: "", departureDate: "", returnDate: "" },
  ]);
  const [travellers, setTravellers] = useState("1 Traveller, Economy");

  // Track errors: e.g., { "0-from": "Required", "0-to": "Required" }
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSegmentChange = (
    index: number,
    field: keyof FlightSegment,
    value: string,
  ) => {
    // Clear error for this specific field when user starts typing
    const errorKey = `${index}-${field}`;
    if (errors[errorKey]) {
      const newErrors = { ...errors };
      delete newErrors[errorKey];
      setErrors(newErrors);
    }

    const newSegments = [...segments];
    newSegments[index] = { ...newSegments[index], [field]: value };
    setSegments(newSegments);
  };

  const addSegment = () => {
    if (segments.length < 5) {
      setSegments([...segments, { from: "", to: "", departureDate: "" }]);
    }
  };

  const removeSegment = (index: number) => {
    setSegments(segments.filter((_, i) => i !== index));
    // Also clean up errors for the removed index if necessary
    setErrors({});
  };

  const handleSearch = () => {
    const newErrors: Record<string, string> = {};

    segments.forEach((segment, index) => {
      if (!segment.from) newErrors[`${index}-from`] = "Origin required";
      if (!segment.to) newErrors[`${index}-to`] = "Destination required";
      if (!segment.departureDate)
        newErrors[`${index}-departureDate`] = "Date required";

      if (tripType === "return" && index === 0 && !segment.returnDate) {
        newErrors[`${index}-returnDate`] = "Return date required";
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const searchParams = { segments, travellers, tripType };
    if (tripType === "multi") {
      navigate("/flight-booking/multi-city", { state: searchParams });
    } else if (tripType === "one-way") {
      navigate("/flight-booking/one-way", { state: searchParams });
    } else {
      navigate("/flight-booking/return", { state: searchParams });
    }
  };

  return (
    <div className="relative min-h-screen w-full font-sans text-white overflow-x-hidden">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage:
            'url("/src/assets/images/flight_booking_hero_image.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-blue-900/30 backdrop-brightness-75"></div>
      </div>

      <NavBar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 pt-16 md:pt-32 pb-20">
        <div className="max-w-2xl mb-12">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1 text-[10px] md:text-xs inline-block mb-4 uppercase tracking-wider">
            📍 Trusted by 2 million travelers worldwide
          </div>
          <h1 className="text-5xl md:text-7xl font-serif mb-6 leading-tight">
            Your Journey
            <br />
            Starts Here
          </h1>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-4 md:p-8 rounded-3xl w-full lg:max-w-6xl shadow-2xl">
          {/* Service Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            <TabButton
              icon={<FlightTakeoff fontSize="small" />}
              label="Flights"
              active
            />
            <Link to="/hotel-booking">
              <TabButton icon={<Hotel fontSize="small" />} label="Hotels" />
            </Link>
            <Link to="/tours-and-packages">
              <TabButton
                icon={<Work fontSize="small" />}
                label="Tours & Packages"
              />
            </Link>
            <Link to="/visa">
              <TabButton
                icon={<DirectionsCar fontSize="small" />}
                label="Visa"
              />
            </Link>
            <Link to="/insurance">
            <TabButton icon={<Security fontSize="small" />} label="Insurance" />
            </Link>
          </div>

          {/* Trip Type Toggle */}
          <RadioGroup
            row
            value={tripType}
            onChange={(e) => {
              setTripType(e.target.value);
              setErrors({}); // Clear errors on type switch
              if (e.target.value === "multi")
                setSegments([
                  { from: "", to: "", departureDate: "" },
                  { from: "", to: "", departureDate: "" },
                ]);
              else
                setSegments([
                  { from: "", to: "", departureDate: "", returnDate: "" },
                ]);
            }}
            className="mb-6"
          >
            {["return", "one-way", "multi"].map((type) => (
              <FormControlLabel
                key={type}
                value={type}
                control={
                  <Radio
                    size="small"
                    sx={{
                      color: "white",
                      "&.Mui-checked": { color: "#3b82f6" },
                    }}
                  />
                }
                label={
                  <span className="text-sm font-medium capitalize">
                    {type.replace("-", " ")}
                  </span>
                }
              />
            ))}
          </RadioGroup>

          {/* Dynamic Search Inputs Area */}
          <div className="space-y-4">
            {segments.map((segment, index) => (
              <div
                key={index}
                className="flex flex-col lg:flex-row items-start gap-2"
              >
                <div
                  className={`grid grid-cols-1 ${tripType === "return" ? "md:grid-cols-4" : "md:grid-cols-3"} lg:flex lg:flex-1 gap-2 bg-white rounded-xl p-2 w-full`}
                >
                  <SearchField
                    placeholder="From"
                    value={segment.from}
                    onChange={(val: string) =>
                      handleSegmentChange(index, "from", val)
                    }
                    icon={<LocationOn className="text-gray-400" />}
                    error={!!errors[`${index}-from`]}
                    helperText={errors[`${index}-from`]}
                  />

                  <SearchField
                    placeholder="To"
                    value={segment.to}
                    onChange={(val: string) =>
                      handleSegmentChange(index, "to", val)
                    }
                    icon={<LocationOn className="text-gray-400" />}
                    error={!!errors[`${index}-to`]}
                    helperText={errors[`${index}-to`]}
                  />

                  <SearchField
                    type="date"
                    placeholder="Departure"
                    value={segment.departureDate}
                    onChange={(val: string) =>
                      handleSegmentChange(index, "departureDate", val)
                    }
                    icon={<CalendarMonth className="text-gray-400" />}
                    error={!!errors[`${index}-departureDate`]}
                    helperText={errors[`${index}-departureDate`]}
                  />

                  {tripType === "return" && index === 0 && (
                    <SearchField
                      type="date"
                      placeholder="Return"
                      value={segment.returnDate || ""}
                      onChange={(val: string) =>
                        handleSegmentChange(index, "returnDate", val)
                      }
                      icon={<CalendarMonth className="text-gray-400" />}
                      error={!!errors[`${index}-returnDate`]}
                      helperText={errors[`${index}-returnDate`]}
                    />
                  )}

                  {index === 0 && (
                    <SearchField
                      placeholder="Travellers"
                      value={travellers}
                      onChange={(val: string) => setTravellers(val)}
                      icon={<Person className="text-gray-400" />}
                    />
                  )}
                </div>

                {tripType === "multi" && (
                  <div className="flex gap-1 pt-2">
                    {index === segments.length - 1 && segments.length < 5 && (
                      <IconButton
                        onClick={addSegment}
                        sx={{
                          color: "white",
                          bgcolor: "rgba(255,255,255,0.1)",
                        }}
                      >
                        {/* <AddCircleOutline /> */}
                      </IconButton>
                    )}
                    {segments.length > 2 && (
                      <IconButton
                        onClick={() => removeSegment(index)}
                        sx={{
                          color: "#ff4444",
                          bgcolor: "rgba(255,255,255,0.1)",
                        }}
                      >
                        <RemoveCircleOutline />
                      </IconButton>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center mt-8 gap-6">
            <div className="flex items-center gap-3 text-sm font-medium">
              <span className="flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              Live prices • Best deals guaranteed
            </div>
            <Button
              variant="contained"
              onClick={handleSearch}
              startIcon={<Search />}
              sx={{
                bgcolor: "#ff0000",
                "&:hover": { bgcolor: "#cc0000" },
                borderRadius: "12px",
                px: 8,
                py: 2,
                fontSize: "1rem",
                textTransform: "none",
                fontWeight: "bold",
                boxShadow: "0 4px 14px 0 rgba(255, 0, 0, 0.39)",
                width: { xs: "100%", md: "auto" },
              }}
            >
              Search Flights
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

// Updated SearchField to show error state
const SearchField = ({
  placeholder,
  icon,
  value,
  onChange,
  type = "text",
  error,
  helperText,
}: any) => (
  <div className="flex flex-col flex-1 min-w-[140px] w-full">
    <div
      className={`flex items-center gap-3 p-3 bg-gray-50 rounded-lg border transition-all 
      ${error ? "border-red-500 ring-1 ring-red-500" : "border-gray-100 focus-within:ring-2 focus-within:ring-blue-400"}`}
    >
      {icon}
      <div className="flex flex-col w-full">
        <label
          className={`text-[10px] uppercase font-bold ml-0.5 ${error ? "text-red-500" : "text-gray-400"}`}
        >
          {placeholder}
        </label>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-transparent border-none outline-none text-black text-sm w-full font-medium"
        />
      </div>
    </div>
    {error && (
      <span className="text-[10px] text-red-500 font-bold mt-1 ml-1">
        {helperText}
      </span>
    )}
  </div>
);

const TabButton = ({
  icon,
  label,
  active = false,
}: {
  icon: any;
  label: string;
  active?: boolean;
}) => (
  <button
    className={`flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-300 ${active ? "bg-white text-blue-600 shadow-lg" : "bg-white/10 text-white hover:bg-white/20"}`}
  >
    {icon}
    <span className="text-sm font-semibold whitespace-nowrap">{label}</span>
  </button>
);

export default HeroSection;
