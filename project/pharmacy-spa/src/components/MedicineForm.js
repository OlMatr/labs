import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const API_URL = 'http://127.0.0.1:8000/api';

function MedicineForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        medicine_name: '',
        price: '',
        quantity_in_stock: '',
        category: '',
    });
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit) {
            fetchMedicine();
        }
    }, [id]);

    const fetchMedicine = async () => {
        try {
            const res = await fetch(`${API_URL}/medicines/${id}/`);
            const data = await res.json();
            setFormData({
                medicine_name: data.medicine_name || '',
                price: data.price || '',
                quantity_in_stock: data.quantity_in_stock || '',
                category: data.category || '',
            });
        } catch (err) {
            setError('Failed to load medicine');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.medicine_name || !formData.price) {
            setError('Medicine name and price are required');
            return;
        }

        try {
            if (isEdit) {
                await fetch(`${API_URL}/medicines/${id}/`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                });
            } else {
                await fetch(`${API_URL}/medicines/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                });
            }
            navigate('/medicines');
        } catch (err) {
            setError('Failed to save medicine');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2>{isEdit ? '✏️ Edit Medicine' : '➕ Add New Medicine'}</h2>
                {error && <div style={styles.error}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="medicine_name"
                        placeholder="Medicine name *"
                        value={formData.medicine_name}
                        onChange={handleChange}
                        style={styles.input}
                    />
                    <input
                        type="number"
                        name="price"
                        placeholder="Price *"
                        step="0.01"
                        value={formData.price}
                        onChange={handleChange}
                        style={styles.input}
                    />
                    <input
                        type="number"
                        name="quantity_in_stock"
                        placeholder="Stock quantity"
                        value={formData.quantity_in_stock}
                        onChange={handleChange}
                        style={styles.input}
                    />
                    <input
                        type="text"
                        name="category"
                        placeholder="Category"
                        value={formData.category}
                        onChange={handleChange}
                        style={styles.input}
                    />
                    <div style={styles.buttons}>
                        <button type="submit" style={styles.saveBtn}>Save</button>
                        <button type="button" onClick={() => navigate('/medicines')} style={styles.cancelBtn}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
    },
    card: {
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        width: '450px',
    },
    input: {
        width: '100%',
        padding: '10px',
        margin: '10px 0',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '16px',
    },
    buttons: {
        display: 'flex',
        gap: '10px',
        marginTop: '20px',
    },
    saveBtn: {
        flex: 1,
        padding: '10px',
        backgroundColor: '#2a9d8f',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    cancelBtn: {
        flex: 1,
        padding: '10px',
        backgroundColor: '#6c757d',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    error: {
        color: 'red',
        marginBottom: '10px',
    },
};

export default MedicineForm;