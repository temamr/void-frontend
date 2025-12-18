import React, { useEffect, useState } from 'react';
import MasonryGrid from '../components/MasonryGrid';
import { api } from '../api/client';


export default function FeedPage() {
const [items, setItems] = useState([]);
const [error, setError] = useState('');
const [loading, setLoading] = useState(true);


useEffect(() => {
(async () => {
try {
setLoading(true);
setError('');
const data = await api.listItems();
setItems(data || []);
} catch (e) {
setError(e.message || 'Ошибка загрузки');
} finally {
setLoading(false);
}
})();
}, []);


return (
<section>
<h1 className="h1">Лента</h1>
{loading && <div className="muted">Загружаю…</div>}
{error && <div className="error">{error}</div>}
{!loading && !error && <MasonryGrid items={items} />}
</section>
);
}