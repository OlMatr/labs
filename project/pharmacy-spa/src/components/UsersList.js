import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_URL = 'http://127.0.0.1:8000/api';

function UsersList({ role }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetch(`${API_URL}/customers/`);
            const data = await res.json();
            setUsers(data);
            setLoading(false);
        } catch (err) {
            setError('Failed to load users');
            setLoading(false);
        }
    };

    const deleteUser = async (id) => {
        if (window.confirm('Delete this user?')) {
            try {
                await fetch(`${API_URL}/customers/${id}/`, { method: 'DELETE' });
                fetchUsers();
            } catch (err) {
                setError('Failed to delete');
            }
        }
    };

    if (loading) return <div style={styles.loading}>Loading...</div>;

    return (
        <div style={styles.container}>
            <h2>👥 Users</h2>
            {error && <div style={styles.error}>{error}</div>}
            <div style={styles.grid}>
                {users.map((user) => (
                    <div key={user.customer_id || user.id} style={styles.card}>
                        <h3>{user.name}</h3>
                        <p>📧 {user.email || 'No email'}</p>
                        <p>📞 {user.phone || 'No phone'}</p>
                        {role === 'admin' && (
                            <div style={styles.buttons}>
                                <Link to={`/users/edit/${user.customer_id || user.id}`} style={styles.editBtn}>
                                    Edit
                                </Link>
                                <button onClick={() => deleteUser(user.customer_id || user.id)} style={styles.deleteBtn}>
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: {
        maxWidth: '1200px',
        margin: '30px auto',
        padding: '0 20px',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px',
        marginTop: '20px',
    },
    card: {
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
    buttons: {
        marginTop: '15px',
        display: 'flex',
        gap: '10px',
    },
    editBtn: {
        backgroundColor: '#61a5c2',
        color: 'white',
        padding: '5px 15px',
        borderRadius: '4px',
        textDecoration: 'none',
        display: 'inline-block',
    },
    deleteBtn: {
        backgroundColor: '#e63946',
        color: 'white',
        border: 'none',
        padding: '5px 15px',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    loading: {
        textAlign: 'center',
        marginTop: '50px',
    },
    error: {
        color: 'red',
        textAlign: 'center',
        marginBottom: '20px',
    },
};

export default UsersList;