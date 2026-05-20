import React, { useState, useEffect } from 'react';

function DemandsList() {
    const [demands, setDemands] = useState([]);

    useEffect(() => {
        loadDemands();
    }, []);

    const loadDemands = () => {
        const saved = JSON.parse(localStorage.getItem('demands') || '[]');
        setDemands(saved.reverse());
    };

    const clearDemands = () => {
        if (window.confirm('Clear all demands?')) {
            localStorage.removeItem('demands');
            setDemands([]);
        }
    };

    if (demands.length === 0) {
        return (
            <div style={styles.container}>
                <h2>📋 Demand Requests</h2>
                <div style={styles.empty}>
                    No demands yet. Request out-of-stock medicines!
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <h2>📋 Demand Requests</h2>
            <button onClick={clearDemands} style={styles.clearBtn}>Clear All</button>
            <div style={styles.list}>
                {demands.map((demand) => (
                    <div key={demand.id} style={styles.card}>
                        <div style={styles.name}>💊 {demand.name}</div>
                        <div style={styles.date}>Requested on: {demand.date}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: {
        maxWidth: '800px',
        margin: '30px auto',
        padding: '0 20px',
    },
    list: {
        marginTop: '20px',
    },
    card: {
        backgroundColor: 'white',
        padding: '15px 20px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '10px',
    },
    name: {
        fontSize: '18px',
        fontWeight: 'bold',
    },
    date: {
        fontSize: '12px',
        color: '#666',
        marginTop: '5px',
    },
    empty: {
        textAlign: 'center',
        padding: '40px',
        backgroundColor: 'white',
        borderRadius: '8px',
        color: '#666',
    },
    clearBtn: {
        backgroundColor: '#e63946',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
        marginBottom: '20px',
    },
};

export default DemandsList;