export interface Cashier {
  id: string;
  userId: string;
  merchantId: string;
  ownerId: string;
  username: string;
  role: "cashier";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CashierLoginRequest {
  businessCode: string;
  username: string;
  password: string;
}

export interface CashierLoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    role: "cashier";
    businessId: string;
    businessName: string;
    businessCode: string;
  };
}

export interface CashierProfile {
  staff: Cashier;
  business: {
    id: string;
    businessName: string | null;
    businessCode: string;
    businessCategory: string | null;
  };
}

export interface CreateCashierRequest {
  username: string;
  password: string;
}

export interface UpdateCashierRequest {
  username?: string | undefined;
}

export interface ResetPasswordRequest {
  newPassword: string;
}
