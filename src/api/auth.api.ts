import API from "./api";

export interface B2BSignupPayload {
  businessName: string;
  businessType: string;
  contactPerson: string;
  businessEmail: string;
  businessMobile: string;
  password: string;

  gstNumber?: string;
  panNumber?: string;
  address: string;
  city: string;
  country: string;
}

export const b2bSignup = (payload: B2BSignupPayload) => {
  return API.post("/b2b/auth/signup", payload);
};


export const b2bLogin = (payload: {
  email: string;
  password: string;
}) => {
  return API.post("/b2b/auth/login", {
    ...payload,
    clientType: "B2B",
  });
};