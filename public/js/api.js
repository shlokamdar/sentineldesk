// The only file that calls fetch(). Pages import { api } from './api.js'.
// Endpoints and fields are listed in docs/API.md.

const TOKEN_KEY = 'sentineldesk_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Thrown for every failed request. statusCode is 0 if the server did not answer.
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

// Turns { status: 'NEW', assignee: '' } into '?status=NEW'. Empty filters are left out.
function toQuery(filters = {}) {
  const used = Object.entries(filters).filter(([, value]) => value !== undefined && value !== null && value !== '');
  return used.length ? `?${new URLSearchParams(used)}` : '';
}

async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`/api${path}`, { method, headers, body: JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  // Every reply should be { statusCode, data, message }, but a crash page may not be JSON.
  const reply = await response.json().catch(() => null);

  // Returning to the login page after a 401 is a separate task (US25).
  if (!response.ok) {
    throw new ApiError(response.status, reply?.message || 'Something went wrong. Please try again.');
  }
  return reply?.data;
}

export const api = {
  get: (path, filters) => request('GET', path + toQuery(filters)),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
};
