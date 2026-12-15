import {useCallback, useEffect, useRef, useState} from "react";
import {useAuth0} from "@auth0/auth0-react";

// Lo que manda snippet-service durante una ejecución (contracts.md).
type ServerMessage = {
    type: "output" | "input" | "end";
    text: string | null;
    error: string | null;
    passed: boolean | null;
};

type State = {
    running: boolean;
    lines: string[];
    // Está esperando un input.
    waiting: boolean;
    // Solo al terminar un test.
    passed: boolean | null;
};

const INITIAL: State = {running: false, lines: [], waiting: false, passed: null};

const runUrl = (snippetId: string): string => {
    const url = new URL(`${import.meta.env.VITE_API_URL}/snippets/${snippetId}/run`, window.location.href);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    return url.toString();
};

const next = (state: State, message: ServerMessage): State => {
    switch (message.type) {
        case "output":
            return {...state, lines: [...state.lines, message.text ?? ""]};
        case "input":
            return {...state, lines: [...state.lines, message.text ?? ""], waiting: true};
        case "end":
            return {
                running: false,
                lines: message.error ? [...state.lines, `Error: ${message.error}`] : state.lines,
                waiting: false,
                passed: message.passed,
            };
    }
};

// Ejecuta un snippet, o uno de sus tests, en vivo. Hay una ejecución a la vez.
export const useLiveExecution = (snippetId: string) => {
    const {getAccessTokenSilently} = useAuth0();
    const [state, setState] = useState<State>(INITIAL);
    const socket = useRef<WebSocket | null>(null);

    const stop = useCallback(() => {
        const current = socket.current;
        socket.current = null;
        current?.close();
        setState((s) => ({...s, running: false, waiting: false}));
    }, []);

    // Al cerrar la pantalla se corta la ejecución.
    useEffect(() => stop, [stop]);

    const run = useCallback((testId?: string) => {
        socket.current?.close();
        const ws = new WebSocket(runUrl(snippetId));
        socket.current = ws;
        setState({...INITIAL, running: true});

        // Si ya se cortó o se empezó otra, lo que llegue de esta no interesa.
        const update = (change: (state: State) => State) => {
            if (socket.current === ws) setState(change);
        };
        const fail = (error: string) =>
            update((s) => s.running ? next(s, {type: "end", text: null, error, passed: null}) : s);

        // El navegador no puede mandar el token en un header: va en el primer mensaje.
        ws.onopen = async () => {
            try {
                const token = await getAccessTokenSilently();
                ws.send(JSON.stringify({type: "start", token, testId}));
            } catch {
                fail("Tu sesión venció. Volvé a iniciar sesión.");
                ws.close();
            }
        };
        ws.onmessage = (event) => update((s) => next(s, JSON.parse(event.data)));
        ws.onclose = () => fail("Se cortó la conexión.");
    }, [snippetId, getAccessTokenSilently]);

    const answer = useCallback((value: string) => {
        socket.current?.send(JSON.stringify({type: "input", value}));
        setState((s) => ({...s, lines: [...s.lines, `> ${value}`], waiting: false}));
    }, []);

    return {...state, run, stop, answer};
};
