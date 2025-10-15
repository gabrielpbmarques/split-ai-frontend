import {
  AuthResponse,
  LoginRequest,
  QuestionRequest,
  GenerateSourceRequest,
  AgentDetail,
  CreateAgentRequest,
  UpdateAgentRequest,
  AgentListItem,
  ReportListItem,
  ReportDetail,
  CreateOrganizationRequest,
  SignUpRequest,
} from '@/types';

const AUTH_BASE_URL = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'http://localhost:4000';
const AGI_BASE_URL = process.env.NEXT_PUBLIC_AGI_SERVICE_URL || 'http://localhost:4000';

class ApiService {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${AUTH_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      } as LoginRequest),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Login failed');
    }
    const json = await response.json();
    const data = json?.data ?? { token: json?.token, user: json?.user };
    return {
      data,
      message: json?.message ?? '',
    } as AuthResponse;
  }

  async askQuestion(
    question: string,
    agentId: string,
    token: string,
    signal?: AbortSignal,
  ): Promise<ReadableStream<Uint8Array> | null> {
    const response = await fetch(`${AGI_BASE_URL}/support/question`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ question, agentId } as QuestionRequest),
      signal,
    });

    if (!response.ok) {
      throw new Error('Failed to send question');
    }

    return response.body;
  }

  async askAttendant(
    question: string,
    agentId: string,
    token: string,
    signal?: AbortSignal,
  ): Promise<string> {
    const response = await fetch(`${AGI_BASE_URL}/chat/attendant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ question, agentId } as QuestionRequest),
      signal,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to send attendant question');
    }

    const text = await response.text();
    return text;
  }

  async createSession(agentId: string, token: string): Promise<void> {
    const response = await fetch(`${AGI_BASE_URL}/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ agent_id: agentId }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to create session');
    }
  }

  async generateAgentSource(data: GenerateSourceRequest, token?: string): Promise<any> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${AGI_BASE_URL}/agent/generate-source`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to generate agent source');
    }

    const contentType = response.headers.get('content-type') || '';
    if (response.status === 204) {
      return null;
    }
    const text = await response.text();
    if (!text) {
      return null;
    }
    if (contentType.includes('application/json')) {
      return JSON.parse(text);
    }
    return text;
  }

  async uploadAgentSource(form: FormData, token?: string): Promise<any> {
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${AGI_BASE_URL}/agent/generate-source/upload`, {
      method: 'POST',
      headers,
      body: form,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to upload agent source');
    }

    const contentType = response.headers.get('content-type') || '';
    if (response.status === 204) {
      return null;
    }
    const text = await response.text();
    if (!text) {
      return null;
    }
    if (contentType.includes('application/json')) {
      return JSON.parse(text);
    }
    return text;
  }

  async listAgents(token: string): Promise<AgentListItem[]> {
    const response = await fetch(`${AGI_BASE_URL}/agent/list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to list agents');
    }

    const json = await response.json();
    return json as AgentListItem[];
  }

  async getAgent(idOrIdentifier: string, token: string): Promise<AgentDetail> {
    const response = await fetch(`${AGI_BASE_URL}/agent/${idOrIdentifier}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to get agent');
    }

    const json = await response.json();
    return json.data as AgentDetail;
  }

  async createAgent(data: CreateAgentRequest, token: string): Promise<{ id: string }> {
    const response = await fetch(`${AGI_BASE_URL}/agent/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to create agent');
    }

    return response.json();
  }

  async updateAgent(idOrIdentifier: string, data: UpdateAgentRequest, token: string): Promise<{ id: string }> {
    const response = await fetch(`${AGI_BASE_URL}/agent/${idOrIdentifier}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to update agent');
    }

    return response.json();
  }

  async createAttendantAgent(data: CreateAgentRequest, token: string): Promise<{ id: string }> {
    const response = await fetch(`${AGI_BASE_URL}/agent/create/attendant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to create attendant agent');
    }

    return response.json();
  }

  async listReports(token: string, filters?: Partial<{ sentiment: 'positive' | 'negative' | 'neutral'; type: 'appointment' | 'order' | 'faq'; agent_id?: string; agent_ids?: string[]; created_at?: string | Date; }>): Promise<ReportListItem[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v === undefined || v === null || v === '') return;
        if (Array.isArray(v)) {
          v.forEach((item) => params.append(k, String(item)));
        } else {
          params.append(k, String(v));
        }
      });
    }
    const url = `${AGI_BASE_URL}/report${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to list reports');
    }

    const json = await response.json();
    if (Array.isArray(json)) return json as ReportListItem[];
    if (Array.isArray(json?.data)) return json.data as ReportListItem[];
    return [];
  }

  async getReport(id: string, token: string): Promise<ReportDetail> {
    const response = await fetch(`${AGI_BASE_URL}/report/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to get report');
    }

    const json = await response.json();
    return (json?.data ?? json) as ReportDetail;
  }

  async createOrganization(data: CreateOrganizationRequest, token: string): Promise<any> {
    const response = await fetch(`${AGI_BASE_URL}/organization`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to create organization');
    }

    const contentType = response.headers.get('content-type') || '';
    if (response.status === 204) return null;
    const text = await response.text();
    if (!text) return null;
    if (contentType.includes('application/json')) return JSON.parse(text);
    return text;
  }

  async signUp(data: SignUpRequest): Promise<any> {
    const response = await fetch(`${AUTH_BASE_URL}/sign-up`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to sign up user');
    }

    const contentType = response.headers.get('content-type') || '';
    if (response.status === 204) return null;
    const text = await response.text();
    if (!text) return null;
    if (contentType.includes('application/json')) return JSON.parse(text);
    return text;
  }
}

export const apiService = new ApiService();
