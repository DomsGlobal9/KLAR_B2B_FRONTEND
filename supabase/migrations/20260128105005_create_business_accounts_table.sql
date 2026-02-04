/*
  # Create Business Accounts Schema

  1. New Tables
    - `business_accounts`
      - `id` (uuid, primary key) - Links to auth.users
      - `business_name` (text) - Name of the business
      - `business_type` (text) - Type of business
      - `contact_person_name` (text) - Admin contact name
      - `business_email` (text, unique) - Business email
      - `business_mobile` (text) - Business phone number
      - `is_verified` (boolean) - Account verification status
      - `created_at` (timestamptz) - Account creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `business_accounts` table
    - Add policy for users to read their own business account
    - Add policy for users to update their own business account
*/

CREATE TABLE IF NOT EXISTS business_accounts (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  business_type text NOT NULL,
  contact_person_name text NOT NULL,
  business_email text UNIQUE NOT NULL,
  business_mobile text NOT NULL,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE business_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own business account"
  ON business_accounts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own business account"
  ON business_accounts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own business account"
  ON business_accounts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
