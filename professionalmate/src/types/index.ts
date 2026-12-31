export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface ProjectInfo {
  name: string;
  version: string;
  platform: string;
  router: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password: string;
  createdAt: string;
}

export interface AuthResult {
  ok: boolean;
  user?: Omit<UserAccount, 'password'>;
  error?: string;
}
