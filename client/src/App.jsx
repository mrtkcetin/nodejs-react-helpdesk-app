import { useEffect, useState } from "react";
import { request } from "./api/client";

import AuthForm from "./components/AuthForm.jsx";
import Dashboard from "./components/Dashboard.jsx";

export default function App() {

    const [token, setToken] = useState(localStorage.getItem("token"));
    const [user,  setUser]  = useState(null);
    
    function handleLogin(newToken) {
        localStorage.setItem("token", newToken.token);
        setToken(newToken.token);
    }
    
    function handleLogout() {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    }

    useEffect(() => {
        if (!token) return;
        
        async function loadUser() {
            try {
                const data = await request("/api/me", {method:"GET"});

                setUser(data);
            } catch (error) {
                localStorage.removeItem("token");
                setToken(null);
                setUser(null);
            }
        };

        loadUser();
    }, [token]);


    return (
        <>
            {token ? <Dashboard user={user} onLogout={handleLogout} /> : <AuthForm onLogin={handleLogin} />}
        </>
    )
};