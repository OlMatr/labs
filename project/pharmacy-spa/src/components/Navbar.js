import React from 'react';
import { Link } from 'react-router-dom';

function Navbar({ role, onLogout }) {
    return (
        <nav style={styles.nav}>
            <div style={styles.container}>
                <h1 style={styles.logo}>💊 PharmaCare</h1>
                <div style={styles.links}>
                    <Link to="/medicines" style={styles.link}>Medicines</Link>
                    <Link to="/users" style={styles.link}>Users</Link>
                    <Link to="/demands" style={styles.link}>Demands</Link>
                    {role === 'admin' && (
                        <Link to="/medicines/create" style={styles.link}>Add Medicine</Link>
                    )}
                    <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
                </div>
            </div>
        </nav>
    );
}

const styles = {
    nav: {
        backgroundColor: '#2c7da0',
        padding: '15px 0',
        color: 'white',
    },
    container: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    logo: {
        fontSize: '24px',
        margin: 0,
    },
    links: {
        display: 'flex',
        gap: '20px',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    link: {
        color: 'white',
        textDecoration: 'none',
    },
    logoutBtn: {
        backgroundColor: 'transparent',
        border: '1px solid white',
        color: 'white',
        padding: '5px 15px',
        borderRadius: '4px',
        cursor: 'pointer',
    },
};

export default Navbar;