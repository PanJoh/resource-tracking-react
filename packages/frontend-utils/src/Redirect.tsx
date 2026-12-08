import { useEffect } from 'react';
import { useNavigate } from 'react-router';

export type RedirectProps = {
    path: string;
}

export default function Redirect({path}: RedirectProps) {
    const navigate = useNavigate();

    useEffect(() => {
        navigate(path);
    }, [navigate])

    return <></>
}