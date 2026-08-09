import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify';
import { APIUrl, handleError, handleSuccess } from '../utils';

function Login() {

    const [loginInfo, setLoginInfo] = useState({
        email: '',
        password: ''
    })

    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        console.log("[Input Change] Field:", name, "Value:", value);
        const copyLoginInfo = { ...loginInfo };
        copyLoginInfo[name] = value;
        setLoginInfo(copyLoginInfo);
    }

    const handleLogin = async (e) => {
        e.preventDefault();
        const { email, password } = loginInfo;
        console.log("[Login Attempt] Email:", email, "Password:", password);

        if (!email || !password) {
            console.warn("[Validation Failed] Email or Password missing");
            return handleError('email and password are required')
        }

        try {
            const url = `${APIUrl}/auth/login`;
            console.log("[API Call] Sending request to:", url, "with body:", loginInfo);

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginInfo)
            });

            console.log("[API Response Status]", response.status);

            const result = await response.json();
            console.log("[API Response Body]", result);

            const { success, message, jwtToken, name, error } = result;

            if (success) {
                console.log("[Login Success] Token:", jwtToken, "User:", name);
                handleSuccess(message);
                localStorage.setItem('token', jwtToken);
                localStorage.setItem('loggedInUser', name);
                setTimeout(() => {
                    navigate('/home')
                }, 1000)
            } else if (error) {
                const details = error?.details[0]?.message;
                console.error("[Validation Error]", details);
                handleError(details);
            } else if (!success) {
                console.warn("[Login Failed]", message);
                handleError(message);
            }

        } catch (err) {
            console.error("[Fetch Error]", err);
            handleError(err.message || err);
        }
    }

    return (
        <div className='container'>
            <h1>Login</h1>
            <form onSubmit={handleLogin}>
                <div>
                    <label htmlFor='email'>Email</label>
                    <input
                        onChange={handleChange}
                        type='email'
                        name='email'
                        placeholder='Enter your email...'
                        value={loginInfo.email}
                    />
                </div>
                <div>
                    <label htmlFor='password'>Password</label>
                    <input
                        onChange={handleChange}
                        type='password'
                        name='password'
                        placeholder='Enter your password...'
                        value={loginInfo.password}
                    />
                </div>
                <button type='submit'>Login</button>
                <span>Does't have an account ?
                    <Link to="/signup">Signup</Link>
                </span>
            </form>
            <ToastContainer />
        </div>
    )
}

export default Login
