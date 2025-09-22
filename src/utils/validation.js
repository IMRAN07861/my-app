export function validateUser({ firstName, lastName, email, department }) {
  const errors = {};
  if (!firstName || firstName.trim().length < 2)
    errors.firstName = 'First name must be at least 2 characters.';
  if (!lastName || lastName.trim().length < 2)
    errors.lastName = 'Last name must be at least 2 characters.';
  if (!email || !/^\S+@\S+\.\S+$/.test(email))
    errors.email = 'Please provide a valid email address.';
  if (!department || department.trim().length < 2)
    errors.department = 'Department is required.';
  return errors;
}
