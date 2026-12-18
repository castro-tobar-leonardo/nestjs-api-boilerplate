export interface MockUser {
  id: string;
  email: string;
  name: string;
  role: string;
  passwordHash: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}