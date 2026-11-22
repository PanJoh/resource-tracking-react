
export type MessageSendFormProps = {
    msgToSend: string;
    onChange: (msg: string) => void;
    onSend: () => void;
}

export default function MessageSendForm(props: MessageSendFormProps) {
    return (
        <div>
            <input type="text" className="msg-to-send-input" onChange={e => props.onChange(e.target.value)} value={props.msgToSend} />
            <button onClick={props.onSend}>Send</button>
        </div>
    )
}