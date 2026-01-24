import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';

const UserManagementPage = () => {
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    
    useEffect(() => {
        fetchUsers();
    }, []);
    
    const fetchUsers = async () => {
        const data = await adminAPI.getAllUsers();
        setUsers(data);
    };
    
    const handleRoleUpdate = async (userId, newRole) => {
        await adminAPI.updateUserRole(userId, newRole);
        fetchUsers(); // Refresh list
    };
    
    const handleSearch = async () => {
        const data = await adminAPI.searchUsers(searchQuery);
        setUsers(data);
    };
    
    return (
        <div>
            <h1>User Management</h1>
            <input 
                type="text" 
                placeholder="Search users..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button onClick={handleSearch}>Search</button>
            
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                                <select 
                                    value={user.role}
                                    onChange={(e) => handleRoleUpdate(user.id, e.target.value)}
                                >
                                    <option value="USER">User</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </td>
                            <td>
                                <button>View Details</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UserManagementPage;