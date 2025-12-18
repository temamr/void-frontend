import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';


export default function LoginPage() {
const nav = useNavigate();
const { login } = useAuth();


const [username, setUsername] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState('');
const [loading, setLoading] = useState(false);


return (
<section className="auth">
<h1 className="h1">Войдите в аккаунт</h1>
<form
className="cardPanel"
onSubmit={async (e) => {
e.preventDefault();
try {
setLoading(true);
setError('');
await login({ username, password });
nav('/');
} catch (e2) {
setError(e2.message || 'Ошибка входа');
} finally {
setLoading(false);
}
}}
>
{error && <div className="error">{error}</div>}


<label className="field">
<span>Имя пользователя</span>
<input value={username} onChange={(e) => setUsername(e.target.value)} required />
</label>


<label className="field">
<span>Пароль</span>
<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
</label>


<button className="primary" disabled={loading} type="submit">
{loading ? 'Вхожу…' : 'Войти'}
</button>


<div className="authFooter muted">Нет аккаунта? <Link to="/register">Регистрация</Link></div>
</form>
</section>
);
}