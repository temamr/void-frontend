const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';


function authHeaders(token) {
return token ? { Authorization: `Token ${token}` } : {};
}


async function request(path, { method = 'GET', token, headers, body } = {}) {
const res = await fetch(`${API_BASE}${path}`, {
method,
headers: {
...headers,
...authHeaders(token),
},
body,
});


// Пытаемся распарсить JSON, но не падаем, если сервер вернул пустоту
const text = await res.text();
const data = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;


if (!res.ok) {
const message = (data && (data.detail || data.error)) || `HTTP ${res.status}`;
throw new Error(message);
}


return data;
}


export const api = {
// Auth
register: (payload) => request('/api/register/', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload),
}),


login: (payload) => request('/api/auth/', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload),
}),


logout: (token) => request('/api/logout/', { method: 'POST', token }),


// Items
listItems: () => request('/api/items/'),
getItem: (id) => request(`/api/items/${id}/`),


createItem: (token, { title, description, imageFile, contact_info }) => {
const fd = new FormData();
fd.append('title', title);
if (description) fd.append('description', description);
if (contact_info) fd.append('contact_info', contact_info);
fd.append('image', imageFile);


return request('/api/items/create/', {
method: 'POST',
token,
body: fd,
});
},


// Profiles
me: (token) => request('/api/profile/me/', { token }),
updateMe: (token, patch) => {
const fd = new FormData();
Object.entries(patch).forEach(([k, v]) => {
if (v === undefined || v === null) return;
fd.append(k, v);
});


return request('/api/profile/me/', {
method: 'PUT',
token,
body: fd,
});
},


publicProfile: (username) => request(`/api/users/${encodeURIComponent(username)}/`),
};