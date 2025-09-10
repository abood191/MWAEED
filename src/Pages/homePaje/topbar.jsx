import {
  Box,
  IconButton,
  Stack,
  Toolbar,
  styled,
  Menu,
  MenuItem,
  Badge ,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import MuiAppBar from "@mui/material/AppBar";
import { useTheme } from "@mui/material/styles";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import NotificationsIcon from "@mui/icons-material/Notifications";
import React, { useState, useContext } from "react";
import { NotificationContext } from "../notification/notification"; 
import JobSwitcher from "../component/JobSwitcher";
import axios from "axios";
import { Button } from "@mui/material";


const drawerWidth = 240;

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const TopBar = ({ open, handleDrawerOpen, setMode }) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);
const [loadingStripe, setLoadingStripe] = useState(false);
const handleStripeOnboard = async () => {
  try {
    setLoadingStripe(true);
    const accessToken = localStorage.getItem("accessToken");
    

    const res = await axios.post(
      "http://localhost:3000/api/user/me/stripe/onboard",
      {},
       { headers: { Authorization: `Bearer ${accessToken}` } }
      
    );

    // إذا الـ API رجع الرابط
    if (res.data?.url) {
     window.open(res.data.url, "_blank", "noopener,noreferrer");
    } else {
      alert("❌ ما في رابط راجع من السيرفر");
    }
  } catch (err) {
    console.error(err);
    alert("⚠️ صار خطأ أثناء إنشاء حساب Stripe" + (err.response?.data?.message || "")+'$accessToken : '+localStorage.getItem("accessToken"));
    console.log('accessToken : '+localStorage.getItem("accessToken"));
  } finally {
    setLoadingStripe(false);
  }
};
  
  const { notifications } = useContext(NotificationContext);

  const handleNotificationClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar position="fixed" open={open}>
      <Toolbar>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          onClick={handleDrawerOpen}
          edge="start"
          sx={{
            marginRight: 5,
            ...(open && { display: "none" }),
          }}
        >
          <MenuIcon />
        </IconButton>

        <Box flexGrow={1}></Box>

        <Stack direction={"row"}>
          <IconButton color="inherit" onClick={handleNotificationClick}>
          <Badge badgeContent={notifications.length} color="error">
            <NotificationsIcon />
            </Badge>

          </IconButton>

          <Menu
  anchorEl={anchorEl}
  open={openMenu}
  onClose={handleMenuClose}
  PaperProps={{
    sx: {
      backgroundColor: "#fff",
      color: "#000",
      mt: 1,
      width: 300,
      maxHeight: `calc(100vh - 100px)`,
      overflowY: "auto",
    },
  }}
>
            {notifications.length === 0 ? (
              <MenuItem disabled>🚫 لا توجد إشعارات جديدة</MenuItem>
            ) : (
              notifications.map((notif, index) => (
                <MenuItem key={index} onClick={handleMenuClose}>
                  <Box>
                  🔔 {notif.title} - <Box sx = {{height : 3 }}></Box> <small>{notif.body}</small><Box></Box>

                   <small style={{ fontSize: "0.7em", color: "#666"}}>
      {new Date(notif.date).toLocaleString("ar-EG", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })}
    </small>
                   </Box>
                </MenuItem>
              ))
            )}
          </Menu>

          {theme.palette.mode === "light" ? (
            <IconButton
              onClick={() => {
                localStorage.setItem("currentMode", "dark");
                setMode("dark");
              }}
              color="inherit"
            >
              <WbSunnyOutlinedIcon />
            </IconButton>
          ) : (
            <IconButton
              onClick={() => {
                localStorage.setItem("currentMode", "light");
                setMode("light");
              }}
              color="inherit"
            >
              <DarkModeOutlinedIcon />
            </IconButton>
          )}
        </Stack>
        <Box ml={2}>
          <JobSwitcher />
          <Button
    variant="contained"
    color="primary"
    onClick={handleStripeOnboard}
    disabled={loadingStripe}
  >
    {loadingStripe ? "جاري التحويل..." : "إنشاء حساب Stripe"}
  </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default TopBar;
