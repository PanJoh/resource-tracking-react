import { TextField, type TextFieldProps } from "@mui/material";

export default function AppTextField(props: TextFieldProps) {
    return <TextField 
                {...props}
                sx={{
                    '& .Mui-focused': {
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'lightgray!important',
                        },
                    },
                    '& label.Mui-focused': {
                        color: 'black',
                    },
            }}/>
}