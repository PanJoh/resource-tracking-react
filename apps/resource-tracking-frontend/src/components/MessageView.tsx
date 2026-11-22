
export type MessageViewProps = {
    msg: string;
}

export default function MessageView(props: MessageViewProps) {
    return <div className="message-view">{props.msg}</div>
}