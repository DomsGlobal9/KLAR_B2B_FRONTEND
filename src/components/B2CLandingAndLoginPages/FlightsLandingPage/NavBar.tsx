import React, { useState, MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  List,
  ListItem,
  Box,
  Container,
  Menu,
  MenuItem,
  ListItemIcon,
  Typography,
  Divider,
  Avatar,
} from '@mui/material';

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
// import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { PersonOutlineOutlined } from '@mui/icons-material';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
// Travel Specific Icons
import FlightIcon from '@mui/icons-material/Flight';
import HotelIcon from '@mui/icons-material/Hotel';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd'; // Visa
import LuggageIcon from '@mui/icons-material/Luggage'; // Tours & Packages
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'; // Insurance

const navLinks = [
  { title: 'Destinations', path: '/flight-booking' },
  { title: 'Experiences', path: '/flight-booking' },
];

const rightLinks = [
  { title: 'Contact Us', path: '/contact-us' },
  { title: 'About Us', path: '/about-us' },
];

// Updated Menu Items: Dashboard removed, Travel services added
const userMenuItems = [
  { title: 'Profile', icon: <PersonOutlineOutlined fontSize="small" />, path: '/profile' },
  { title: 'Flights', icon: <FlightIcon fontSize="small" />, path: '/flight-booking' },
  { title: 'Hotels', icon: <HotelIcon fontSize="small" />, path: '/hotel-booking' },
  { title: 'Visa', icon: <AssignmentIndIcon fontSize="small" />, path: '/visa' },
  { title: 'Tours & Packages', icon: <LuggageIcon fontSize="small" />, path: '/tours-and-packages' },
  { title: 'Insurance', icon: <VerifiedUserIcon fontSize="small" />, path: '/insurance' },
  { title: 'Settings', icon: <SettingsIcon fontSize="small" />, path: '/profile' },
  { title: 'Logout', icon: <LogoutIcon fontSize="small" />, path: '/', isDanger: true },
];

const NavBar: React.FC = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => setIsDrawerOpen(!isDrawerOpen);

  const handleOpenUserMenu = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseUserMenu = () => setAnchorEl(null);

  return (
    <>
      <AppBar
        position="absolute"
        elevation={0}
        sx={{
          background: 'transparent',
          boxShadow: 'none',
          py: { xs: 1, md: 2 },
          zIndex: 1100,
        }}
      >
        <Container maxWidth={false} sx={{ px: { xs: 2, md: 8 } }}>
          <Toolbar disableGutters className="flex justify-between items-center">

            {/* LEFT SECTION */}
            <Box className="hidden md:flex items-center space-x-10 flex-1">
              {navLinks.map((link) => (
                <Link
                  key={link.title}
                  to={link.path}
                  className="text-white text-lg font-medium hover:text-gray-300 transition-colors no-underline"
                >
                  {link.title}
                </Link>
              ))}
            </Box>

            {/* CENTER LOGO */}
            <Box className="flex justify-center items-center px-4">
              <Link to="/flight-booking">
                <img
                  src="/src/assets/images/klar_travels_logo.png"
                  alt="Klar Travels"
                  className="h-16 md:h-24 w-auto object-contain transition-transform hover:scale-105"
                />
              </Link>
            </Box>

            {/* RIGHT SECTION */}
            <Box className="hidden md:flex items-center justify-end space-x-10 flex-1">
              {rightLinks.map((link) => (
                <Link
                  key={link.title}
                  to={link.path}
                  className="text-white text-lg font-medium hover:text-gray-300 transition-colors no-underline"
                >
                  {link.title}
                </Link>
              ))}

              {/* PROFILE TRIGGER */}
              <Box
                onMouseEnter={handleOpenUserMenu}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  ml: 1,
                  p: 0.5,
                  borderRadius: '50%',
                  transition: 'all 0.2s',
                  '&:hover': { boxShadow: '0px 0px 8px rgba(255,255,255,0.3)' }
                }}
              >
                <Avatar
                  sx={{
                    width: 35,
                    height: 35,
                    bgcolor: '#4f5b6d',
                    '& .MuiSvgIcon-root': { fontSize: 22 }
                  }}
                >
                  <PersonOutlineOutlined />
                </Avatar>
              </Box>
            </Box>

            {/* MOBILE HAMBURGER */}
            <Box className="md:hidden flex flex-1 justify-end">
              <IconButton onClick={handleDrawerToggle} sx={{ color: 'white' }}>
                <MenuIcon sx={{ fontSize: '2.5rem' }} />
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* DESKTOP DROPDOWN MENU */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseUserMenu}
        MenuListProps={{
          onMouseLeave: handleCloseUserMenu,
          sx: { py: 1 }
        }}
        sx={{
          '& .MuiPaper-root': {
            borderRadius: 2,
            mt: 1,
            minWidth: 200, // Increased slightly for longer labels
            boxShadow: '0px 5px 15px rgba(0,0,0,0.15)',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {userMenuItems.map((item) => (
          <MenuItem
            key={item.title}
            onClick={handleCloseUserMenu}
            component={Link}
            to={item.path}
            sx={{
              color: item.isDanger ? 'error.main' : 'text.primary',
              gap: 1.5,
              py: 1.2
            }}
          >
            <ListItemIcon sx={{ color: item.isDanger ? 'error.main' : 'inherit', minWidth: 'auto' }}>
              {item.icon}
            </ListItemIcon>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>{item.title}</Typography>
          </MenuItem>
        ))}
      </Menu>

      {/* MOBILE DRAWER */}
      <Drawer
        anchor="right"
        open={isDrawerOpen}
        onClose={handleDrawerToggle}
        PaperProps={{
          sx: {
            width: '100%',
            maxWidth: 300,
            backgroundColor: '#0a1157',
            color: 'white',
            p: 3,
          }
        }}
      >
        <Box sx={{ height: '100%' }} role="presentation">
          <Box className="flex justify-end mb-6">
            <IconButton onClick={handleDrawerToggle} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </Box>

          <List>
            {[...navLinks, ...rightLinks].map((link) => (
              <ListItem key={link.title} disablePadding sx={{ mb: 2 }}>
                <Link
                  to={link.path}
                  onClick={handleDrawerToggle}
                  style={{ textDecoration: 'none', color: 'white', width: '100%', fontSize: '1.2rem' }}
                >
                  {link.title}
                </Link>
              </ListItem>
            ))}

            <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', my: 3 }} />

            <Typography variant="overline" sx={{ px: 1, color: 'rgba(255,255,255,0.5)', display: 'block', mb: 1 }}>
              Services & Account
            </Typography>

            {userMenuItems.map((item) => (
              <ListItem key={item.title} disablePadding sx={{ mb: 1 }}>
                <Link
                  to={item.path}
                  onClick={handleDrawerToggle}
                  style={{
                    textDecoration: 'none',
                    color: item.isDanger ? '#ff5252' : 'white',
                    width: '100%',
                    padding: '8px 0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  {item.icon}
                  <span style={{ fontSize: '1.1rem' }}>{item.title}</span>
                </Link>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default NavBar;