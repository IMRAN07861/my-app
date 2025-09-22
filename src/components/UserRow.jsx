import React from 'react';

export default function UserRow({ user, onEdit, onDelete }) {
  return (
    <tr>
      <td>{user.id}</td>
      <td>{user.firstName || user.name?.split(' ')[0] || ''}</td>
      <td>{user.lastName || user.name?.split(' ')[1] || ''}</td>
      <td>{user.email}</td>
      <td>{user.department || user.company?.name || '-'}</td>
      <td>
        <button onClick={()=>onEdit(user)}>Edit</button>
        <button onClick={()=>onDelete(user)}>Delete</button>
      </td>
    </tr>
  );
}
