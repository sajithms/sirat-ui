import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  CheckCircle,
  Pending,
  Warning,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useGetCasesQuery } from '@/services/casesApi';
import { useGetRulesQuery } from '@/services/rulesApi';
import { useGetAnalyticsSummaryQuery } from '@/services/analyticsApi';
import { useAppSelector } from '@/app/hooks';
import { isCentralBankRole } from '@/common/rbac';

const StatCard = ({ title, value, icon, color, trend }: any) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography color="text.secondary" variant="caption">
            {title}
          </Typography>
          <Typography variant="h4" sx={{ mt: 1, fontWeight: 'bold' }}>
            {value}
          </Typography>
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
              <TrendingUp fontSize="small" color={trend > 0 ? 'success' : 'error'} />
              <Typography variant="caption" sx={{ ml: 0.5 }}>
                {trend > 0 ? '+' : ''}{trend}% this month
              </Typography>
            </Box>
          )}
        </Box>
        <Box
          sx={{
            bgcolor: `${color}.lighter`,
            borderRadius: 2,
            p: 1.5,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const DashboardPage = () => {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  const isCentralBank = isCentralBankRole(user?.role);

  const { data: casesData, isLoading: casesLoading } = useGetCasesQuery({
    bankId: isCentralBank ? undefined : user?.bankId,
  });
  const { data: rulesData } = useGetRulesQuery({
    bankId: isCentralBank ? undefined : user?.bankId,
  });
  const { data: analytics } = useGetAnalyticsSummaryQuery({
    scope: isCentralBank ? 'CENTRALBANK' : 'BANK',
    bankId: isCentralBank ? undefined : user?.bankId,
  });

  if (casesLoading) {
    return <LinearProgress />;
  }

  const pendingCases = casesData?.data.filter((c) => c.status === 'PENDING').length || 0;
  const approvedCases = casesData?.data.filter((c) => c.status === 'APPROVED').length || 0;
  const activeRules = rulesData?.filter((r) => r.status === 'ACTIVE').length || 0;

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('nav.dashboard')}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Welcome back, {user?.name}
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 3, mb: 3 }}>
        <StatCard
          title="Total Cases"
          value={casesData?.total || 0}
          icon={<Pending color="primary" />}
          color="primary"
          trend={12}
        />
        <StatCard
          title="Pending Review"
          value={pendingCases}
          icon={<Warning color="warning" />}
          color="warning"
        />
        <StatCard
          title="Approved Cases"
          value={approvedCases}
          icon={<CheckCircle color="success" />}
          color="success"
          trend={8}
        />
        <StatCard
          title="Active Rules"
          value={activeRules}
          icon={<TrendingUp color="info" />}
          color="info"
        />
      </Box>

      {analytics && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('analytics.caseVolumes')}
              </Typography>
              <Box sx={{ mt: 2 }}>
                {Object.entries(analytics.caseVolumes.byType).map(([type, count]) => (
                  <Box key={type} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">{type.replace(/_/g, ' ')}</Typography>
                      <Typography variant="body2" fontWeight="bold">{count}</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(count / analytics.caseVolumes.total) * 100}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Key Metrics
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{t('analytics.approvalRate')}</Typography>
                    <Chip label={`${analytics.approvalRate}%`} color="success" size="small" />
                  </Box>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{t('analytics.avgReviewTime')}</Typography>
                    <Chip label={`${analytics.avgReviewTime} hrs`} color="info" size="small" />
                  </Box>
                </Box>
                {analytics.detectionRate && (
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">{t('analytics.detectionRate')}</Typography>
                      <Chip label={`${analytics.detectionRate}%`} color="primary" size="small" />
                    </Box>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default DashboardPage;
