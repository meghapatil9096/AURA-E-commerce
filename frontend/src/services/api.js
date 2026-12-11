const API_BASE = '/api';
const TOKEN_KEY = 'ecommerce_admin_token';
const USER_SESSION_KEY = 'ecommerce_user_session';

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getUserSession() {
  try {
    const raw = localStorage.getItem(USER_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setUserSession(session) {
  localStorage.setItem(USER_SESSION_KEY, JSON.stringify(session));
}

export function clearUserSession() {
  localStorage.removeItem(USER_SESSION_KEY);
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if ((response.status === 401 || response.status === 403) && path.startsWith('/admin')) {
      clearAdminToken();
    }
    const message =
      data?.message ||
      (data?.fieldErrors ? Object.values(data.fieldErrors).join(', ') : null) ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

function authHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function fetchPublicProducts({ category, search } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());
  const query = params.toString();
  return request(`/products${query ? `?${query}` : ''}`);
}

export function fetchPublicProduct(id) {
  return request(`/products/${id}`);
}

export function fetchCategories() {
  return request('/products/categories');
}

export async function adminLogin(username, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setAdminToken(data.token);
  return data;
}

export async function userLogin(email, password) {
  const data = await request('/auth/user/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setUserSession({ token: data.token, name: data.username, role: data.role });
  return data;
}

export async function userRegister(name, email, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  setUserSession({ token: data.token, name: data.username, role: data.role });
  return data;
}

export function forgotPassword(email) {
  return request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(email, token, newPassword) {
  return request('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, token, newPassword }),
  });
}

export async function userLogout() {
  const session = getUserSession();
  try {
    if (session?.token) {
      await request('/auth/user/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.token}` },
      });
    }
  } finally {
    clearUserSession();
  }
}

export function fetchAdminCustomers() {
  return request('/admin/customers', {
    headers: authHeaders(),
  });
}

export function checkoutOrder(items) {
  const session = getUserSession();
  return request('/orders/checkout', {
    method: 'POST',
    headers: session?.token ? { Authorization: `Bearer ${session.token}` } : {},
    body: JSON.stringify({
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    }),
  });
}

export function fetchAdminProducts() {
  return request('/admin/products', {
    headers: authHeaders(),
  });
}

export function createProduct(payload) {
  return request('/admin/products', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
}

export function updateProduct(id, payload) {
  return request(`/admin/products/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
}

export function toggleProductVisibility(id) {
  return request(`/admin/products/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders(),
  });
}

export function deleteProduct(id) {
  return request(`/admin/products/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
}
