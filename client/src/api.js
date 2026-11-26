export const API_URL = 'http://localhost:5000';

// helper for all fetch calls. If the access token expired (401),
// it asks /auth/refresh for a new one and retries once.
export async function api(path, options = {}) {
  const send = () => fetch(API_URL + '/api' + path, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + localStorage.getItem('accessToken')
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  let res = await send();

  if (res.status === 401 && !path.startsWith('/auth') && localStorage.getItem('refreshToken')) {
    const r = await fetch(API_URL + '/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: localStorage.getItem('refreshToken') })
    });
    if (r.ok) {
      const d = await r.json();
      localStorage.setItem('accessToken', d.accessToken);
      res = await send();
    } else {
      localStorage.clear();
      window.location.href = '/login';
    }
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
