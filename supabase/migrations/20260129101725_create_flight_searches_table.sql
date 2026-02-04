/*
  # Create flight searches table

  ## Overview
  Creates a table to store flight search queries made by users, enabling search history and analytics.

  ## New Tables
  
  ### `flight_searches`
  - `id` (uuid, primary key) - Unique identifier for each search
  - `user_id` (uuid, nullable) - Reference to the user who made the search (nullable for guest searches)
  - `trip_type` (text) - Type of trip: "Return", "One Way", or "Multi City"
  - `from_location` (text) - Departure location
  - `to_location` (text) - Arrival location
  - `departure_date` (date) - Date of departure
  - `return_date` (date, nullable) - Date of return (null for one-way trips)
  - `travelers` (text) - Information about travelers (e.g., "1 Pax, Economy, Regular")
  - `search_timestamp` (timestamptz) - When the search was performed
  - `created_at` (timestamptz) - Timestamp of record creation

  ## Security
  
  ### Row Level Security (RLS)
  - Enable RLS on `flight_searches` table
  - Authenticated users can insert their own searches
  - Authenticated users can view their own searches
  - Public users can insert searches (for guest bookings)

  ## Notes
  
  1. Guest searches are allowed (user_id can be null) to support users who aren't logged in
  2. Search history helps users quickly re-search previous routes
  3. Data can be used for analytics and popular routes
*/

CREATE TABLE IF NOT EXISTS flight_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  trip_type text NOT NULL,
  from_location text NOT NULL,
  to_location text NOT NULL,
  departure_date date NOT NULL,
  return_date date,
  travelers text DEFAULT '1 Pax, Economy, Regular',
  search_timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE flight_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert flight searches"
  ON flight_searches
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Users can view own searches"
  ON flight_searches
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Guests can view their searches"
  ON flight_searches
  FOR SELECT
  TO anon
  USING (user_id IS NULL);

CREATE INDEX IF NOT EXISTS idx_flight_searches_user_id ON flight_searches(user_id);
CREATE INDEX IF NOT EXISTS idx_flight_searches_timestamp ON flight_searches(search_timestamp DESC);
