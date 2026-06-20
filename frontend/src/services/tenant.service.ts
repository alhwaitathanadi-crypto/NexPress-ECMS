import api from './api';

export interface RegisterTenantDto {
  email: string;
  passwordHash?: string; // Client typically sends 'password', Backend hashes it.
  password?: string;
  firstName: string;
  lastName: string;
  siteName: string;
  companyName: string;
  domain: string;
}

export const tenantService = {
  register: async (data: RegisterTenantDto) => {
    const response = await api.post('/tenants/register', data);
    return response.data;
  },

  checkAvailability: async (domain: string) => {
    const response = await api.get(`/tenants/check-availability?domain=${domain}`);
    return response.data as { available: boolean };
  },
};

export default tenantService;
