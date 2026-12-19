import type {
  AuthStatus,
  BootstrapPayload,
  CaseUpdate,
  ContactMessage,
  GalleryItem,
  LegalArticle,
  ProfileData,
} from '../types';

import { DEFAULT_ARTICLES, DEFAULT_CASES, DEFAULT_GALLERY, DEFAULT_PROFILE } from '../data/defaults';

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json');
}

async function parseJson<T>(res: Response): Promise<T> {
  if (!isJsonResponse(res)) {
    throw new Error('Backend server is not connected.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

function authHeaders(token: string | null): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function fetchPublicBootstrap(): Promise<BootstrapPayload> {
  try {
    const res = await fetch('/api/public/bootstrap', { cache: 'no-store' });
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as BootstrapPayload;
      return { ...data, backendAvailable: true };
    }
  } catch {
    // Fall through to static hosting defaults
  }
  return {
    profile: DEFAULT_PROFILE,
    cases: DEFAULT_CASES,
    articles: DEFAULT_ARTICLES,
    gallery: DEFAULT_GALLERY,
    backendAvailable: false,
  };
}

export async function submitContactInquiry(payload: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}, backendAvailable = true): Promise<{ success: boolean; id: string; mode: 'server' | 'netlify' }> {
  if (backendAvailable) {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok && isJsonResponse(res)) {
      const data = await parseJson<{ success: boolean; id: string }>(res);
      return { ...data, mode: 'server' };
    }
    if (isJsonResponse(res)) {
      // Genuine validation/rate-limit error from Express backend
      await parseJson(res);
    }
  }

  // Netlify Forms fallback for static deployments
  const encoded = new URLSearchParams({
    'form-name': 'contact',
    name: payload.name,
    phone: payload.phone,
    email: payload.email,
    subject: payload.subject || 'General Legal Consultation',
    message: payload.message,
  }).toString();

  const netlifyRes = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: encoded,
  });
  if (!netlifyRes.ok) {
    throw new Error('Could not submit inquiry right now. Please contact via WhatsApp or phone.');
  }
  return { success: true, id: `netlify-${Date.now()}`, mode: 'netlify' };
}

export async function fetchAuthStatus(token: string | null): Promise<AuthStatus> {
  try {
    const res = await fetch('/api/auth/status', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: 'no-store',
    });
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as AuthStatus;
      return { ...data, backendAvailable: true };
    }
  } catch {
    // Static host without Node backend
  }
  return {
    setupRequired: false,
    envOverride: false,
    adminEmail: 'abhishekprajapati0744@gmail.com',
    authenticated: false,
    backendAvailable: false,
  };
}

export async function setupAdminAccount(payload: {
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<{ token: string; adminEmail: string }> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; adminEmail: string }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function logoutAdmin(token: string | null): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: authHeaders(token),
  }).catch(() => undefined);
}

export async function changeAdminPassword(
  token: string,
  payload: { currentPassword: string; newPassword: string; confirmPassword: string }
): Promise<{ success: boolean; token: string }> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function uploadImageFile(token: string, file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('फोटो का आकार 5 MB से कम होना चाहिए। (Image must be under 5 MB.)');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read file.'));
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ dataUrl }),
  });
  const result = await parseJson<{ imageUrl: string }>(res);
  return result.imageUrl;
}

export async function updateProfile(
  token: string,
  profile: Partial<ProfileData>
): Promise<{ profile: ProfileData }> {
  const res = await fetch('/api/admin/profile', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(profile),
  });
  return parseJson(res);
}

export async function createCaseUpdate(
  token: string,
  payload: Omit<CaseUpdate, 'id' | 'createdAt'>
): Promise<{ item: CaseUpdate }> {
  const res = await fetch('/api/admin/cases', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function updateCaseUpdate(
  token: string,
  id: string,
  payload: Partial<Omit<CaseUpdate, 'id' | 'createdAt'>>
): Promise<{ item: CaseUpdate }> {
  const res = await fetch(`/api/admin/cases/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteCaseUpdate(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/cases/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function createArticle(
  token: string,
  payload: Omit<LegalArticle, 'id' | 'createdAt'>
): Promise<{ item: LegalArticle }> {
  const res = await fetch('/api/admin/articles', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function updateArticle(
  token: string,
  id: string,
  payload: Partial<Omit<LegalArticle, 'id' | 'createdAt'>>
): Promise<{ item: LegalArticle }> {
  const res = await fetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteArticle(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function createGalleryItem(
  token: string,
  payload: Omit<GalleryItem, 'id' | 'createdAt'>
): Promise<{ item: GalleryItem }> {
  const res = await fetch('/api/admin/gallery', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteGalleryItem(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function fetchAdminMessages(token: string): Promise<{ messages: ContactMessage[] }> {
  const res = await fetch('/api/admin/messages', {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  return parseJson(res);
}

export async function markMessageRead(
  token: string,
  id: string,
  read: boolean
): Promise<{ item: ContactMessage }> {
  const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ read }),
  });
  return parseJson(res);
}

export async function deleteAdminMessage(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function downloadDatabaseBackup(token: string): Promise<void> {
  const res = await fetch('/api/admin/backup', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Could not generate backup.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kanunmitra-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
