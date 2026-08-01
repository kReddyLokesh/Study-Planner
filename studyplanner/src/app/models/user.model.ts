export interface User {
  id?: number;
  name: string;
  email: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
  password?: string;
}

export interface AuthResponse {
  token: string;
  user?: User;
}

export interface ChangePasswordRequest {
  email: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface UpdateUserInfoRequest {
  email: string;
  newName?: string;
  newPhoneNumber?: string;
  newDateOfBirth?: string;
  newAddress?: string;
  newEmail?: string;
}

export interface ForgotPasswordRequest {
  email: string;
  newPassword?: string;
}
