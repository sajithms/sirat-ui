import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Container,
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useLoginMutation } from '@/services/authApi';
import { setCredentials } from '@/app/authSlice';
import { setLanguage } from '@/app/uiSlice';
import { useAppSelector } from '@/app/hooks';

const LoginPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading, error }] = useLoginMutation();
  const language = useAppSelector((state) => state.ui.language);

  const [email, setEmail] = useState('supervisor@centralbank.sa');
  const [password, setPassword] = useState('password123');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await login({ email, password }).unwrap();
      dispatch(setCredentials(result));
      navigate('/');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const handleLanguageChange = (_: React.MouseEvent<HTMLElement>, newLang: 'en' | 'ar' | null) => {
    if (newLang) {
      dispatch(setLanguage(newLang));
      i18n.changeLanguage(newLang);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={8} sx={{ p: 4, borderRadius: 3 }}>
          <Box sx={{ mb: 3, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {t('app.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('app.tagline')}
            </Typography>
            
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
              <ToggleButtonGroup
                value={language}
                exclusive
                onChange={handleLanguageChange}
                size="small"
              >
                <ToggleButton value="en">English</ToggleButton>
                <ToggleButton value="ar">العربية</ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>

          <Typography variant="h5" gutterBottom sx={{ mt: 3 }}>
            {t('auth.welcome')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {t('auth.signInToContinue')}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {t('auth.invalidCredentials')}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label={t('auth.email')}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label={t('auth.password')}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{ mt: 3 }}
            >
              {isLoading ? t('common.loading') : t('auth.login')}
            </Button>
          </form>

          <Box sx={{ mt: 3, p: 2, bgcolor: 'info.lighter', borderRadius: 1 }}>
            <Typography variant="caption" display="block" gutterBottom fontWeight="bold">
              Demo Credentials:
            </Typography>
            <Typography variant="caption" display="block">
              supervisor@centralbank.sa / password123
            </Typography>
            <Typography variant="caption" display="block">
              fraud@alrajhibank.com.sa / password123
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
