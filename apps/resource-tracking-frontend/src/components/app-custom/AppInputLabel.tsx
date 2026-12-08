import { InputLabel, type InputLabelProps } from "@mui/material";

export default function AppInputLabel(props: InputLabelProps) {
    return <InputLabel
                {...props}
                sx={{
                    '&.Mui-focused': {
                        color: 'rgba(0,0,0,0.6)',
                    },
                }}>
                    {props.children}
                </InputLabel>
            
}