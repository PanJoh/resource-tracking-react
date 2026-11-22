import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LoginAction } from "./store/user-saga";
import { useNavigate } from "react-router";
import { selectLoggedIn } from "./store/user-slice";


export function Login() {
    const navigate = useNavigate();
    const loggedIn = useSelector(selectLoggedIn);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const dispatch = useDispatch();

    const login = useCallback(() => {
        if (!password || !username) {
            return;
        }

        dispatch(LoginAction({username, password}));
    }, [password, username, dispatch]);

    const loginEnabled = username && password;

    useEffect(() => {
        if (loggedIn) {
            navigate('/');
            return;
        }
    }, [loggedIn, navigate]);

    return (
        <div className="login-form">
            <div className="user-name-container">
                <label>Username: </label>
                <input type="text" onChange={e => setUsername(e.target.value)} value={username} />
            </div>
            <div className="password-container">
                <label>Password: </label>
                <input type="password" onChange={e => setPassword(e.target.value)} value={password} />
            </div>
            {
                loginEnabled 
                ? <button onClick={login}>Login</button>
                : undefined
            }
        </div>
    )

}