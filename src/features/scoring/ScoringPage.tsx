import { Box, Typography, Paper, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useGetLiveScoresQuery } from '@/services/scoringApi';

const ScoringPage = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetLiveScoresQuery();

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('nav.scoring')}
      </Typography>
      <Box sx={{ mt: 3 }}>
        {!isLoading && data?.map((score) => (
          <Paper key={score.transactionId} sx={{ p: 3, mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6">{score.transactionId}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Confidence: {(score.confidence * 100).toFixed(0)}%
                </Typography>
              </Box>
              <Chip
                label={`Score: ${score.score}`}
                color={score.score > 70 ? 'error' : score.score > 40 ? 'warning' : 'success'}
                size="medium"
              />
            </Box>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default ScoringPage;
