export interface Owner {
  id: string;
  userId: string;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  ghanaCardNumber: string | null;
  smileIdJobId: string | null;
  identityVerified: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateOwnerProfileRequest {
  fullName: string;
  phone?: string;
}

export interface VerifyIdentityRequest {
  ghanaCardNumber: string;
  firstName: string;
  lastName: string;
  dob: string;
}

export interface VerifyIdentityResponse {
  verified: boolean;
  resultCode: string;
  resultText: string;
  owner: Owner;
}
