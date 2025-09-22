import React from 'react';

export default function Pagination({
  total, page, setPage, limit, setLimit
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pages = [];
  for(let i = 1; i <= totalPages; i++) pages.push(i);
  return (
    <div className="pagination">
      <div>
        <label>Rows:
          <select value={limit} onChange={e=>setLimit(Number(e.target.value))}>
            {[10,25,50,100].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <div className="pager">
        <button disabled={page<=1} onClick={()=>setPage(page-1)}>Prev</button>
        {pages.slice(0, 10).map(p => (
          <button key={p} className={p===page? 'active':''} onClick={()=>setPage(p)}>{p}</button>
        ))}
        <button disabled={page>=totalPages} onClick={()=>setPage(page+1)}>Next</button>
      </div>
      <div>{`Page ${page} / ${totalPages}`}</div>
    </div>
  );
}
