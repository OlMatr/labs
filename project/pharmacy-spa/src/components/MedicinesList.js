import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_URL = 'http://127.0.0.1:8000/api';

function MedicinesList({ role }) {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchMedicines();
    }, []);

    const fetchMedicines = async () => {
        try {
            const res = await fetch(`${API_URL}/medicines/`);
            const data = await res.json();
            setMedicines(data);
            setLoading(false);
        } catch (err) {
            setError('Failed to load medicines');
            setLoading(false);
        }
    };

    const deleteMedicine = async (id) => {
        if (window.confirm('Delete this medicine?')) {
            try {
                await fetch(`${API_URL}/medicines/${id}/`, { method: 'DELETE' });
                fetchMedicines();
            } catch (err) {
                setError('Failed to delete');
            }
        }
    };

    const addToDemand = (medicineName) => {
        const demands = JSON.parse(localStorage.getItem('demands') || '[]');
        demands.push({
            id: Date.now(),
            name: medicineName,
            date: new Date().toLocaleString(),
        });
        localStorage.setItem('demands', JSON.stringify(demands));
        alert(`✅ "${medicineName}" added to demands!`);
    };

    const buyMedicine = (medicineName) => {
        alert(`✅ Purchased: ${medicineName}. Thank you!`);
    };

    if (loading) return <div style={styles.loading}>Loading medicines...</div>;

    return (
        <div style={styles.container}>
            <h2>💊 Available Medicines</h2>
            {error && <div style={styles.error}>{error}</div>}
            <div style={styles.grid}>
                {medicines.map((medicine) => {
                    const isOutOfStock = medicine.quantity_in_stock === 0;
                    const isAdmin = role === 'admin';
                    const medicineId = medicine.medicine_id || medicine.id;

                    return (
                        <div key={medicineId} style={styles.card}>
                            <h3>{medicine.medicine_name}</h3>
                            <p style={styles.category}>Category: {medicine.category || 'General'}</p>
                            <p style={styles.price}>💰 ${parseFloat(medicine.price).toFixed(2)}</p>
                            <p style={isOutOfStock ? styles.outOfStock : styles.inStock}>
                                {!isOutOfStock 
                                    ? `✅ In stock: ${medicine.quantity_in_stock} units` 
                                    : '❌ Out of stock'}
                            </p>
                            <div style={styles.buttons}>
                                <button 
                                    onClick={() => buyMedicine(medicine.medicine_name)} 
                                    disabled={isOutOfStock}
                                    style={isOutOfStock ? styles.disabledBtn : styles.buyBtn}
                                >
                                    💊 Buy
                                </button>
                                {isOutOfStock && (
                                    <button 
                                        onClick={() => addToDemand(medicine.medicine_name)}
                                        style={styles.demandBtn}
                                    >
                                        📝 Add to Demand
                                    </button>
                                )}
                                {isAdmin && (
                                    <>
                                        <Link to={`/medicines/edit/${medicineId}`} style={styles.editBtn}>
                                            ✏️ Edit
                                        </Link>
                                        <button 
                                            onClick={() => deleteMedicine(medicineId)}
                                            style={styles.deleteBtn}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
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
    category: {
        color: '#666',
        fontSize: '14px',
    },
    price: {
        fontSize: '20px',
        fontWeight: 'bold',
        color: '#2a9d8f',
        margin: '10px 0',
    },
    inStock: {
        color: '#2a9d8f',
        margin: '10px 0',
    },
    outOfStock: {
        color: '#e63946',
        margin: '10px 0',
    },
    buttons: {
        marginTop: '15px',
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
    },
    buyBtn: {
        backgroundColor: '#2a9d8f',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    demandBtn: {
        backgroundColor: '#e9c46a',
        color: '#333',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    editBtn: {
        backgroundColor: '#61a5c2',
        color: 'white',
        padding: '8px 16px',
        borderRadius: '4px',
        textDecoration: 'none',
        display: 'inline-block',
    },
    deleteBtn: {
        backgroundColor: '#e63946',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    disabledBtn: {
        backgroundColor: '#ccc',
        color: '#666',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'not-allowed',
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

export default MedicinesList;