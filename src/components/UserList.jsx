import React, { useEffect, useState, useMemo } from 'react';
import {
  fetchUsers, addUser, updateUser, deleteUser, fetchUser
} from '../api/apiService';
import UserRow from './UserRow';
import UserForm from './UserForm';
import Pagination from './Pagination';
import FilterModal from './FilterModal';
import SearchSortBar from './SearchSortBar';
import useDebounce from '../hooks/useDebounce';

export default function UserList() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]); // local users state for add/edit/delete to simulate persistence
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  // UI controls
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [sortBy, setSortBy] = useState('');
  const [sortDir, setSortDir] = useState('asc');
  const [filter, setFilter] = useState({});
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    setLoading(true);
    fetchUsers()
      .then(data => {
        // Map JSONPlaceholder users to our shape
        const mapped = data.map(u => {
          const [first, ...last] = (u.name || '').split(' ');
          return {
            id: u.id,
            firstName: first || '',
            lastName: last.join(' ') || '',
            email: u.email,
            department: (u.company && u.company.name) || 'General',
            raw: u
          };
        });
        setUsers(mapped); // initial local copy
      })
      .catch(err => {
        console.error(err);
        setError('Failed to fetch users. Try again later.');
      })
      .finally(() => setLoading(false));
  }, []);

  // Derived data: filtered, searched, sorted
  const processed = useMemo(() => {
    let arr = [...users];

    if (filter.firstName) arr = arr.filter(u => (u.firstName || '').toLowerCase().includes(filter.firstName.toLowerCase()));
    if (filter.lastName) arr = arr.filter(u => (u.lastName || '').toLowerCase().includes(filter.lastName.toLowerCase()));
    if (filter.email) arr = arr.filter(u => (u.email || '').toLowerCase().includes(filter.email.toLowerCase()));
    if (filter.department) arr = arr.filter(u => (u.department || '').toLowerCase().includes(filter.department.toLowerCase()));

    if (debouncedSearch && debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      arr = arr.filter(u =>
        (u.firstName||'').toLowerCase().includes(q) ||
        (u.lastName||'').toLowerCase().includes(q) ||
        (u.email||'').toLowerCase().includes(q) ||
        (u.department||'').toLowerCase().includes(q)
      );
    }

    if (sortBy) {
      arr.sort((a,b) => {
        const av = (a[sortBy] || '').toString().toLowerCase();
        const bv = (b[sortBy] || '').toString().toLowerCase();
        if (av < bv) return sortDir === 'asc' ? -1 : 1;
        if (av > bv) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return arr;
  }, [users, filter, debouncedSearch, sortBy, sortDir]);

  // Pagination slice
  const total = processed.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages]);

  const start = (page-1)*limit;
  const pageData = processed.slice(start, start + limit);

  // Actions
  const handleAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = async (user) => {
    setLoading(true);
    try {
      const full = await fetchUser(user.id).catch(()=>user);
      const [first, ...rest] = (full.name || `${user.firstName} ${user.lastName}`).split(' ');
      setEditing({
        id: user.id,
        firstName: first,
        lastName: rest.join(' '),
        email: full.email || user.email,
        department: user.department
      });
      setShowForm(true);
    } catch (err) {
      setError('Failed to fetch user details.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete user ${user.firstName} ${user.lastName}?`)) return;
    try {
      await deleteUser(user.id);
      setUsers(prev => prev.filter(u => u.id !== user.id));
    } catch (err) {
      setError('Failed to delete user.');
    }
  };

  const handleSave = async (form) => {
    if (editing && editing.id) {
      try {
        const payload = { ...form, id: editing.id };
        await updateUser(editing.id, payload);
        setUsers(prev => prev.map(u => u.id === editing.id ? { ...u, ...payload } : u));
        setShowForm(false);
      } catch (err) {
        setError('Failed to update user.');
      }
    } else {
      try {
        const payload = { ...form };
        const res = await addUser(payload);
        const newId = Math.max(0, ...users.map(u => u.id)) + 1;
        const newUser = { id: res.id || newId, ...payload };
        setUsers(prev => [newUser, ...prev]);
        setShowForm(false);
      } catch (err) {
        setError('Failed to add user.');
      }
    }
  };

  return (
    <div className="user-list">
      <h2>User Management Dashboard</h2>
      <div className="toolbar">
        <button onClick={handleAdd}>Add User</button>
        <SearchSortBar
          search={search} setSearch={setSearch}
          sortBy={sortBy} setSortBy={setSortBy}
          sortDir={sortDir} setSortDir={setSortDir}
          onOpenFilter={()=>setFilterOpen(true)}
        />
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading ? <div>Loading...</div> : (
        <>
        <table className="users-table">
          <thead>
            <tr>
              <th>ID</th><th>First</th><th>Last</th><th>Email</th><th>Department</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length ? pageData.map(u => (
              <UserRow key={u.id} user={u} onEdit={handleEdit} onDelete={handleDelete} />
            )) : (
              <tr><td colSpan="6">No users found</td></tr>
            )}
          </tbody>
        </table>

        <Pagination
          total={total}
          page={page}
          setPage={setPage}
          limit={limit}
          setLimit={setLimit}
        />
        </>
      )}

      {showForm && (
        <div className="drawer">
          <h3>{editing ? 'Edit user' : 'Add new user'}</h3>
          <UserForm
            initial={editing || {}}
            onCancel={() => setShowForm(false)}
            onSave={handleSave}
          />
        </div>
      )}

      <FilterModal
        isOpen={filterOpen}
        onClose={()=>setFilterOpen(false)}
        onApply={(f)=>setFilter(f)}
        initial={filter}
      />
    </div>
  );
}
