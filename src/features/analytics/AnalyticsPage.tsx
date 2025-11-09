import { Box, Typography, Card, CardContent, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useGetAnalyticsSummaryQuery } from '@/services/analyticsApi';
import { useAppSelector } from '@/app/hooks';
import { isCentralBankRole } from '@/common/rbac';

const AnalyticsPage = () => {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  const isCentralBank = isCentralBankRole(user?.role);

  const { data, isLoading } = useGetAnalyticsSummaryQuery({
    scope: isCentralBank ? 'CENTRALBANK' : 'BANK',
    bankId: isCentralBank ? undefined : user?.bankId,
  });

  if (isLoading || !data) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('analytics.title')}
      </Typography>
      
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 3, mt: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('analytics.approvalRate')}
            </Typography>
            <Chip label={`${data.approvalRate}%`} color="success" size="medium" />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('analytics.avgReviewTime')}
            </Typography>
            <Chip label={`${data.avgReviewTime} hrs`} color="info" size="medium" />
          </CardContent>
        </Card>
        
        {data.detectionRate && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('analytics.detectionRate')}
              </Typography>
              <Chip label={`${data.detectionRate}%`} color="primary" size="medium" />
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default AnalyticsPage;
