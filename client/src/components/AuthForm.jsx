import { useState } from "react";
import { request } from "../api/client";

export default function AuthForm({onLogin}) {

    const [loginType, toggleType] = useState(true);

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [error,   setError]     = useState("");
    const [loading, setLoading]   = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setLoading(true);
        
        try {
            const endpoint = loginType ? "/api/login" : "/api/register";

            const data = await request(endpoint, {method:"POST", body:{username:username, password:password}});
            
            onLogin(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        };
    };

    return (
        <>
            <h4 className="center" style={{marginTop: 40+"px", textAlign:"center"}}>Login or register</h4>
            <article>
                <h2>{loginType ? "Login" : "Register"} Form</h2>
                <form onSubmit={handleSubmit}>
                    <input type="text"     placeholder="Username" autoComplete="off" value={username} onChange={(event) => setUsername(event.target.value)}></input>
                    <input type="password" placeholder="Password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)}></input>
                    {error && <h6 style={{textAlign:"center"}}>{error}</h6>}
                    <button type="submit" disabled={loading}>{loginType ? "Login" : "Register"}</button>
                    <h5 onClick={() => {toggleType(!loginType);setError("");}} style={{textAlign:"center", cursor:"pointer"}}>{!loginType ? "Already have an account? Click here to log in." : "Don't have an account? Click here to register."}</h5>
                </form>
            </article>
        </>
    )
};