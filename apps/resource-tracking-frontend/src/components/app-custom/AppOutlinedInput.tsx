import { OutlinedInput, type OutlinedInputProps } from "@mui/material";

export default function AppOutlinedInput(props: OutlinedInputProps) {
    return <OutlinedInput 
            {...props}
            sx={{
                '&.Mui-focused': {
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'lightgray',
                    },
                },
            }}/>
}
