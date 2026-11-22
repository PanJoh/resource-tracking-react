import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Connect, Disconnect, SendEchoMessage, SubscribeToEcho, UnsubscribeFromEcho } from "./store/echo-saga";
import { selectAuthToken } from "./store/user-slice";
import { useNavigate } from "react-router";
import { selectEchoMessage } from "./store/echo-slice";
import MessageSendForm from "./components/MessageSendForm";
import MessageView from "./components/MessageView";
import { LogoutAction } from "./store/user-saga";

function Home() {
    const dispatch = useDispatch();
    const authToken = useSelector(selectAuthToken);
    const echoMessage = useSelector(selectEchoMessage);
    const navigate = useNavigate();
    const [initialized, setInitialized] = useState(false);
    const [subscribed, setSubcribed] = useState(false);
    const [msgToSend, setMsgToSend] = useState('');

    useEffect(() => {
        if (authToken == null) {
            navigate('/login');
            return;
        }
        dispatch(Connect());
        
        setTimeout(() => setInitialized(true), 0);

    }, [dispatch, setInitialized, navigate, authToken]);



    const subscribeToEcho = useCallback(() => {
        dispatch(SubscribeToEcho());
        setSubcribed(true);
    }, [dispatch]);

    const unsubscribeFromEcho = useCallback(() => {
        dispatch(UnsubscribeFromEcho());
        setSubcribed(false);
    }, [dispatch]);

    const toggleSubscribed = useCallback(() => {
        if (subscribed) {
            unsubscribeFromEcho();
        } else {
            subscribeToEcho();
        }
    }, [subscribeToEcho, unsubscribeFromEcho, subscribed]);

    const sendMsg = useCallback(() => {
        dispatch(SendEchoMessage(msgToSend));
    }, [dispatch, msgToSend]);

    useEffect(() => {
        return () => {
            dispatch(Disconnect());
        }
    }, [dispatch]);

    const logOut = useCallback(() => {
        dispatch(LogoutAction());
        navigate('/login');
    }, [dispatch, navigate])


    return  initialized && <div>
                <div className="sub-unsub-container">
                    <button onClick={toggleSubscribed}>
                        {subscribed ? 'unsubscribe' : 'subscribe'}
                    </button>
                    <button onClick={logOut}>Logout</button>
                </div>
                { subscribed 
                    ? <div>
                        <MessageSendForm msgToSend={msgToSend} onChange={msg => setMsgToSend(msg)} onSend={sendMsg} />
                        {echoMessage && <MessageView msg={echoMessage} />}
                    </div>
                    : undefined
                }
            </div>
}

export default Home;