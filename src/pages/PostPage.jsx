import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';


export default function PostPage() {
const { id } = useParams();
const [item, setItem] = useState(null);
const [error, setError] = useState('');


useEffect(() => {
(async () => {
try {
setError('');
const data = await api.getItem(id);
setItem(data);
} catch (e) {
setError(e.message || 'Ошибка');
}
})();
}, [id]);


if (error) return <div className="error">{error}</div>;
if (!item) return <div className="muted">Загружаю…</div>;


return (
<article className="post">
<div className="postImg">
<img src={item.image} alt={item.title} />
</div>
<div className="postInfo">
<h1 className="h1">{item.title}</h1>
<div className="muted">
Автор: <Link to={`/u/${encodeURIComponent(item.seller)}`}>@{item.seller}</Link>
</div>
{item.description && <p className="p">{item.description}</p>}
{item.contact_info && (
<div className="box">
<div className="label">Контакты</div>
<div className="p">{item.contact_info}</div>
</div>
)}
</div>
</article>
);
}