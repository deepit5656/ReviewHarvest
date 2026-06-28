import client from './client';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export const authApi = {
  login: async (email: string, password: string): Promise<TokenResponse> => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await client.post('/api/v1/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  register: async (name: string, email: string, password: string): Promise<User> => {
    const response = await client.post('/api/v1/auth/register', { name, email, password });
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await client.get('/api/v1/auth/me');
    return response.data;
  },
};
