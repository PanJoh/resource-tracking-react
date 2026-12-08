import { type ReactNode, useEffect, useRef, useState } from "react";
import { useNavigate } from 'react-router';

export type GuardLogic = () => boolean | 'pending';

export type GuardProps = {
    logic: GuardLogic;
    redirectPath: string;
    element: ReactNode;
}

export default function Guard({
    logic,
    redirectPath,
    element
}: GuardProps) {
    const [initialized, setInitialized] = useState(false);
    const initRef = useRef(true);
    const canNavigate = logic();
    const navigate = useNavigate();

    useEffect(() => {
        if (canNavigate === 'pending') {
            return;
        }

        if (initRef.current) {
            initRef.current = false;
            setInitialized(true);
        }

        if (!canNavigate) {
            navigate(redirectPath);
        }
    }, [initRef, setInitialized, canNavigate, navigate]);

    return initialized && element;
}