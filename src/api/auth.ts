import { apiClient } from './client';

export type Role = 'farmer' | 'podLeader';

export type AuthUser = {
  id: string;
  username: string;
  name: string;
  role: Role;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export type LoginPayload = {
  username: string;
  password: string;
  role?: Role;
};

export async function loginWithCredentials(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', {
    username: payload.username,
    password: payload.password,
    role: payload.role,
  });
  return data;
}

