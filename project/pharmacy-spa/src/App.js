import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import UsersList from './components/UsersList';
import UserForm from './components/UserForm';
import MedicinesList from './components/MedicinesList';
import MedicineForm from './components/MedicineForm';
import DemandsList from './components/DemandsList';
import Navbar from './components/Navbar';

function App() {
    const [isAuth, setIsAuth] = useState(false);
    const [userRole, setUserRole] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (token) {
            setIsAuth(true);
            setUserRole(role);
        }
    }, []);

    const handleLogin = (role) => {
        setIsAuth(true);
        setUserRole(role);
        localStorage.setItem('token', 'fake-token');
        localStorage.setItem('role', role);
    };

    const handleLogout = () => {
        setIsAuth(false);
        setUserRole(null);
        localStorage.removeItem('token');
        localStorage.removeItem('role');
    };

    return (
        <BrowserRouter>
            {isAuth && <Navbar role={userRole} onLogout={handleLogout} />}
            <Routes>
                <Route path="/login" element={
                    isAuth ? <Navigate to="/medicines" /> : <Login onLogin={handleLogin} />
                } />
                <Route path="/medicines" element={
                    isAuth ? <MedicinesList role={userRole} /> : <Navigate to="/login" />
                } />
                <Route path="/medicines/create" element={
                    isAuth && userRole === 'admin' ? <MedicineForm /> : <Navigate to="/medicines" />
                } />
                <Route path="/medicines/edit/:id" element={
                    isAuth && userRole === 'admin' ? <MedicineForm /> : <Navigate to="/medicines" />
                } />
                <Route path="/users" element={
                    isAuth ? <UsersList role={userRole} /> : <Navigate to="/login" />
                } />
                <Route path="/users/create" element={
                    isAuth && userRole === 'admin' ? <UserForm /> : <Navigate to="/users" />
                } />
                <Route path="/users/edit/:id" element={
                    isAuth && userRole === 'admin' ? <UserForm /> : <Navigate to="/users" />
                } />
                <Route path="/demands" element={
                    isAuth ? <DemandsList /> : <Navigate to="/login" />
                } />
                <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;