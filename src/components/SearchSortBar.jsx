import React from 'react';

export default function SearchSortBar({
  search, setSearch,
  sortBy, setSortBy,
  sortDir, setSortDir,
  onOpenFilter
}) {
  return (
    <div className="search-sort-bar">
      <input
        placeholder="Search by first/last name, email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="sort-controls">
        <label>
          Sort:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="">--None--</option>
            <option value="firstName">First Name</option>
            <option value="lastName">Last Name</option>
            <option value="email">Email</option>
            <option value="department">Department</option>
          </select>
        </label>
        <button onClick={() => setSortDir(sortDir === 'asc' ? 'desc' : 'asc')}>
          {sortDir === 'asc' ? 'Asc' : 'Desc'}
        </button>
      </div>
      <button onClick={onOpenFilter}>Filter</button>
    </div>
  );
}
