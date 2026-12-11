import { useState } from "react"
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import { Button } from "@/components/ui/button"


function Login() {

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const navigate = useNavigate();


    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {

            // Send payload to FastAPI

            const formData = new URLSearchParams();
            formData.append('username', username);
            formData.append('password', password);


            const response = await apiClient.post('/auth/login', formData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            // Save token into local storage
            localStorage.setItem('token', response.data.access_token);

            // return to dashboard
            navigate('/')
        } catch (error) {
            setError(error.response?.data?.detail || 'Invalid username or password');
        }
    }


    return (
        <div>
            <form onSubmit={handleLogin}>
                <input
                    type="text"
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    value={username}
                />

                <input
                    type="password"
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    value={password}
                />

                <Button variant="outline" type="submit">Log in</Button>
               

            </form>
        </div>
    )
}

export default Login