import { Button, List, ListItem, ListItemButton, ListItemText, styled } from "@mui/material";
import { Link } from "react-router";

const DrawerContentBox = styled('div')(({theme}) => ({
    [theme.breakpoints.up('xs')]: {
        paddingTop: '48px',
    },
    [theme.breakpoints.up('sm')]: {
        paddingTop: '64px'
    },
}));

export type DrawerContentProps = {
  onClick: () => void;
  onLogout: () => void;
}

export default function DrawerContent({
  onClick,
  onLogout,
}: DrawerContentProps) {
  return (
    <DrawerContentBox>
      <List onClick={onClick}>
        <ListItem>
          <ListItemButton component={Link} to="/resources">
            <ListItemText primary="Resources" />
          </ListItemButton>
        </ListItem>
        <ListItem>
          <ListItemButton component={Button} onClick={onLogout}>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </DrawerContentBox>
  )
}
