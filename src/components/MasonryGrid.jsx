import React from 'react';
import { Link } from 'react-router-dom';


export default function MasonryGrid({ items }) {
return (
<div className="masonry">
{items.map((it) => (
<Link key={it.id} to={`/post/${it.id}`} className="card">
<div className="imgWrap">
<img src={it.image} alt={it.title} loading="lazy" />
</div>
<div className="cardMeta">
<div className="cardTitle">{it.title}</div>
<div className="cardSub">@{it.seller}</div>
</div>
</Link>
))}
</div>
);
}