import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  AccountBalance,
  Assessment,
  Rule,
  Psychology,
  Search,
  History,
  Analytics,
  Folder,
  Add,
  RateReview,
  Settings,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { logout } from '@/app/authSlice';
import { setLanguage } from '@/app/uiSlice';
import { useCan } from '@/common/hooks/useCan';

const DRAWER_WIDTH = 260;
const MAIN_LEFT_MARGIN = 30;

const AppLayout = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const language = useAppSelector((state) => state.ui.language);

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const canManageBanks = useCan('manage_banks');
  const canSubmitCases = useCan('submit_cases');
  const canReviewCases = useCan('review_cases');
  const canManageRules = useCan('manage_rules');
  const canViewScoring = useCan('view_scoring');
  const canAccessBTIN = useCan('access_btin');
  const canViewAudit = useCan('view_audit');
  const canViewAnalytics = useCan('view_analytics');
  const canManageMasterData = user?.role === 'CONSORTIUM_ADMIN';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleLanguageChange = (_: React.MouseEvent<HTMLElement>, newLang: 'en' | 'ar' | null) => {
    if (newLang) {
      dispatch(setLanguage(newLang));
      i18n.changeLanguage(newLang);
    }
  };

  const menuItems = [
    { key: 'dashboard', label: t('nav.dashboard'), icon: <Dashboard />, path: '/', show: true },
    { key: 'banks', label: t('nav.banks'), icon: <AccountBalance />, path: '/banks', show: canManageBanks },
    { key: 'cases', label: t('nav.cases'), icon: <Folder />, path: '/cases', show: canSubmitCases || canReviewCases },
    { key: 'submitCase', label: t('nav.submitCase'), icon: <Add />, path: '/cases/submit', show: canSubmitCases },
    { key: 'reviewCases', label: t('nav.reviewCases'), icon: <RateReview />, path: '/cases/review', show: canReviewCases },
    { key: 'rules', label: t('nav.rules'), icon: <Rule />, path: '/rules', show: canManageRules },
    { key: 'scoring', label: t('nav.scoring'), icon: <Psychology />, path: '/scoring', show: canViewScoring },
    { key: 'btin', label: t('nav.btin'), icon: <Search />, path: '/btin', show: canAccessBTIN },
    { key: 'analytics', label: t('nav.analytics'), icon: <Analytics />, path: '/analytics', show: canViewAnalytics },
    { key: 'audit', label: t('nav.audit'), icon: <History />, path: '/audit', show: canViewAudit },
    { key: 'masterData', label: t('nav.masterData'), icon: <Settings />, path: '/masters', show: canManageMasterData },
  ];

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: 'primary.main',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setDrawerOpen(!drawerOpen)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          
          <Assessment sx={{ mr: 1 }} />
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {t('app.title')}
          </Typography>

          <ToggleButtonGroup
            value={language}
            exclusive
            onChange={handleLanguageChange}
            size="small"
            sx={{ mr: 2 }}
          >
            <ToggleButton value="en" sx={{ color: 'white', borderColor: 'white' }}>EN</ToggleButton>
            <ToggleButton value="ar" sx={{ color: 'white', borderColor: 'white' }}>AR</ToggleButton>
          </ToggleButtonGroup>

          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
            <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
              {user?.name.charAt(0)}
            </Avatar>
          </IconButton>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle1">{user?.name}</Typography>
              <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
              <Typography variant="caption" display="block" color="primary">{user?.role}</Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleLogout}>{t('auth.logout')}</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="persistent"
        open={drawerOpen}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', mt: 2 }}>
          <List>
            {menuItems.filter((item) => item.show).map((item) => (
              <ListItem key={item.key} disablePadding>
                <ListItemButton onClick={() => navigate(item.path)}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          pt: 3,
          pr: { xs: 2, sm: 3 },
          pb: 3,
          pl: { xs: 1.5, sm: 2 },
          mt: 8,
          ml: drawerOpen ? `${MAIN_LEFT_MARGIN}px` : 0,
          transition: 'margin-left 0.3s',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default AppLayout;
