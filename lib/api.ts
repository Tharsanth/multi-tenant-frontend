import axios from 'axios';
import Cookies from 'js-cookie';

// API Base URLs
const CORE_API_URL = process.env.NEXT_PUBLIC_CORE_API_URL || 'http://localhost:8080/api';
const CHAT_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || 'http://localhost:8081/api';

// Create axios instances
const coreApi = axios.create({
  baseURL: CORE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const chatApi = axios.create({
  baseURL: CHAT_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
const addAuthInterceptor = (api: typeof coreApi) => {
  api.interceptors.request.use(
    (config) => {
      // Check for super admin token first, then regular token
      const token = Cookies.get('superAdminToken') || Cookies.get('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
};

addAuthInterceptor(coreApi);
addAuthInterceptor(chatApi);

// Response interceptor for error handling
const addResponseInterceptor = (api: typeof coreApi) => {
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Check if this is a super admin request
        const isSuperAdmin = !!Cookies.get('superAdminToken');

        if (isSuperAdmin) {
          // Super admin token expired or invalid
          Cookies.remove('superAdminToken');
          Cookies.remove('superAdminEmail');
          window.location.href = '/sp-admin/login';
        } else {
          // Regular user token expired or invalid
          Cookies.remove('token');
          Cookies.remove('user');
          Cookies.remove('tenantId');
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
  );
};

addResponseInterceptor(coreApi);
addResponseInterceptor(chatApi);

// Types
export interface SignupRequest {
  email: string;
  password: string;
  organisationName: string;
  firstname?: string;
  lastname?: string;
  middlename?: string;
  phoneNumber?: string;
  countryCode?: string;
  addressline1?: string;
  addressline2?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  email: string;
  tenantId: string;
}

export interface GenericResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface Case {
  id?: number;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assignedTo?: string;
  createdDate?: string;
  updatedDate?: string;
}

export interface ChatRoom {
  id?: number;
  name: string;
  description?: string;
  createdBy?: string;
  isGroup?: boolean;
  createdDate?: string;
  updatedDate?: string;
}

export interface ChatMessage {
  id?: number;
  roomId: number;
  senderId: string;
  content: string;
  messageType?: 'TEXT' | 'IMAGE' | 'FILE';
  isDeleted?: boolean;
  createdDate?: string;
  updatedDate?: string;
}

// Auth API
export const authApi = {
  signup: (data: SignupRequest) =>
    coreApi.post<GenericResponse>('/auth/signup', data),

  login: async (data: LoginRequest) => {
    const response = await coreApi.post<AuthResponse>('/auth/login', data);
    // Store token and user data in cookies
    if (response.data.token) {
      Cookies.set('token', response.data.token, { expires: 0.5 }); // 12 hours
      Cookies.set('user', response.data.email);
      Cookies.set('tenantId', response.data.tenantId);
    }
    return response;
  },

  logout: () => {
    Cookies.remove('token');
    Cookies.remove('user');
    Cookies.remove('tenantId');
  },

  validateToken: () =>
    coreApi.get<GenericResponse>('/auth/validate'),
};

// Case API
export const caseApi = {
  getAll: () =>
    coreApi.get<Case[]>('/cases'),

  getById: (id: number) =>
    coreApi.get<Case>(`/cases/${id}`),

  create: (data: Case) =>
    coreApi.post<Case>('/cases', data),

  update: (id: number, data: Case) =>
    coreApi.put<Case>(`/cases/${id}`, data),

  delete: (id: number) =>
    coreApi.delete(`/cases/${id}`),
};

// Chat Room API
export const chatRoomApi = {
  getAll: () =>
    chatApi.get<ChatRoom[]>('/chat/rooms'),

  getById: (id: number) =>
    chatApi.get<ChatRoom>(`/chat/rooms/${id}`),

  create: (data: ChatRoom) =>
    chatApi.post<ChatRoom>('/chat/rooms', data),

  update: (id: number, data: ChatRoom) =>
    chatApi.put<ChatRoom>(`/chat/rooms/${id}`, data),

  delete: (id: number) =>
    chatApi.delete(`/chat/rooms/${id}`),
};

// Chat Message API
export const chatMessageApi = {
  getByRoomId: (roomId: number) =>
    chatApi.get<ChatMessage[]>(`/chat/rooms/${roomId}/messages`),

  send: (data: ChatMessage) =>
    chatApi.post<ChatMessage>('/chat/messages', data),

  delete: (id: number) =>
    chatApi.delete(`/chat/messages/${id}`),
};

// Team Member Types
export interface TeamMember {
  id?: number;
  email: string;
  firstName: string;
  lastName?: string;
  middleName?: string;
  phoneNumber?: string;
  countryCode?: string;
  role: string;
  status: string;
  adminId?: number;
  createdDate?: string;
  updatedDate?: string;
}

export interface CreateTeamMemberRequest {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  middleName?: string;
  phoneNumber?: string;
  countryCode?: string;
  role?: string;
}

export interface TeamMemberListResponse {
  success: boolean;
  message: string;
  data?: TeamMember[];
  totalItems?: number;
}

// Team Member API
export const teamMemberApi = {
  getAll: (params?: { page?: number; size?: number; search?: string }) =>
    coreApi.get<TeamMemberListResponse>('/users', { params }),

  getById: (id: number) =>
    coreApi.get<GenericResponse>(`/users/${id}`),

  getMe: () =>
    coreApi.get<GenericResponse>('/users/me'),

  create: (data: CreateTeamMemberRequest) =>
    coreApi.post<GenericResponse>('/users', data),

  update: (id: number, data: Partial<CreateTeamMemberRequest>) =>
    coreApi.put<GenericResponse>(`/users/${id}`, data),

  delete: (id: number) =>
    coreApi.delete<GenericResponse>(`/users/${id}`),

  changeStatus: (id: number, status: string) =>
    coreApi.put<GenericResponse>(`/users/${id}/status`, null, { params: { status } }),
};

// Helper function to check if user is authenticated
export const isAuthenticated = () => {
  return !!Cookies.get('token');
};

// Helper function to get current user
export const getCurrentUser = () => {
  return Cookies.get('user');
};

// Helper function to get tenant ID
export const getTenantId = () => {
  return Cookies.get('tenantId');
};

// Super Admin Types
export interface SuperAdminLoginRequest {
  email: string;
  password: string;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
}

export interface SuperAdminUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  countryCode?: string;
  phoneNumber?: string;
  tokenExpireIn?: number;
}

export interface SuperAdminResponse {
  success: boolean;
  message: string;
  data?: SuperAdminUser;
  token?: string;
  totalItems?: number;
}

export interface TenantListResponse {
  success: boolean;
  message: string;
  data?: TenantDetail[];
  totalItems?: number;
}

export interface TenantDetail {
  id: number;
  email: string;
  organisation: string;
  firstname?: string;
  lastname?: string;
  phonenumber?: string;
  activated: boolean;
  createdDate?: string;
}

export interface CreateTenantRequest {
  email: string;
  password: string;
  organisationName: string;
  firstname?: string;
  lastname?: string;
  middlename?: string;
  phoneNumber?: string;
  countryCode?: string;
  addressline1?: string;
  addressline2?: string;
}

// Super Admin API
export const superAdminApi = {
  login: (data: SuperAdminLoginRequest) =>
    coreApi.post<SuperAdminResponse>('/v1/tenant/sp-admin/login', data),

  verifyOtp: async (data: VerifyOTPRequest) => {
    const response = await coreApi.post<SuperAdminResponse>('/v1/tenant/sp-admin/verify-otp', data);
    if (response.data.token) {
      Cookies.set('superAdminToken', response.data.token, { expires: 0.5 });
      Cookies.set('superAdminEmail', response.data.data?.email || data.email);
    }
    return response;
  },

  getMe: () =>
    coreApi.get<SuperAdminResponse>('/v1/tenant/me'),

  searchTenants: (params: { searchKey?: string; page?: number; size?: number; sortBy?: string; sortOrder?: string }) =>
    coreApi.get<TenantListResponse>('/v1/tenant/searchAdminList', { params }),

  getTenantByEmail: (tenantEmail: string) =>
    coreApi.get<SuperAdminResponse>('/v1/tenant/user', { params: { tenantEmail } }),

  createTenant: (data: CreateTenantRequest) =>
    coreApi.post<GenericResponse>('/v1/tenant/create', data),

  logout: () => {
    Cookies.remove('superAdminToken');
    Cookies.remove('superAdminEmail');
  },
};

// Helper functions for Super Admin
export const isSuperAdminAuthenticated = () => {
  return !!Cookies.get('superAdminToken');
};

export const getSuperAdminEmail = () => {
  return Cookies.get('superAdminEmail');
};

export const getSuperAdminToken = () => {
  return Cookies.get('superAdminToken');
};
