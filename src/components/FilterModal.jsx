// FilterModal.jsx
import React, { useState } from 'react';

export default function FilterModal({ isOpen, onClose, onApply, initial }) {
  const [filter, setFilter] = useState(initial || {});

  const handleChange = e => setFilter({ ...filter, [e.target.name]: e.target.value });
  const handleApply = () => onApply(filter);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <h4>Filter Users</h4>
        <input
          type="text"
          name="firstName"
          placeholder="First Name"
          value={filter.firstName || ''}
          onChange={handleChange}
        />
        <input
          type="text"
          name="lastName"
          placeholder="Last Name"
          value={filter.lastName || ''}
          onChange={handleChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={filter.email || ''}
          onChange={handleChange}
        />
        <input
          type="text"
          name="department"
          placeholder="Department"
          value={filter.department || ''}
          onChange={handleChange}
        />
        <div className="modal-buttons">
          <button className="apply-btn" onClick={handleApply}>Apply</button>
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
