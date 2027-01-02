const createUser = (name, role) => ({ name, role, isAdmin: role === 'admin' });
