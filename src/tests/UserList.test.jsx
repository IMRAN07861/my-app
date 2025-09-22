import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import UserList from '../src/components/UserList';
import * as api from '../src/api/apiService';

const mockUsers = [
  { id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com', department: 'Dev' },
  { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', department: 'QA' }
];

test('renders user list after fetch', async () => {
  jest.spyOn(api, 'fetchUsers').mockResolvedValueOnce(mockUsers.map(u => ({ id: u.id, name: `${u.firstName} ${u.lastName}`, email: u.email, company: {name: u.department} })));
  render(<UserList />);
  expect(screen.getByText(/Loading/)).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText('John')).toBeInTheDocument());
  expect(screen.getByText('jane@example.com')).toBeInTheDocument();
});
