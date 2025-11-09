import { useState } from 'react';
import { Box, Typography, Paper, TextField, Button, MenuItem } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useSearchBTINMutation } from '@/services/btinApi';
import { BTINEntityType } from '@/types';

const BTINSearchPage = () => {
  const { t } = useTranslation();
  const [searchBTIN, { data, isLoading }] = useSearchBTINMutation();
  
  const [entityType, setEntityType] = useState<BTINEntityType>('DEVICE_HASH');
  const [queryHash, setQueryHash] = useState('');

  const handleSearch = () => {
    searchBTIN({ entityType, queryHash });
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('btin.title')}
      </Typography>
      <Paper sx={{ p: 3, mt: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <TextField
            select
            label={t('btin.entityType')}
            value={entityType}
            onChange={(e) => setEntityType(e.target.value as BTINEntityType)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="DEVICE_HASH">Device Hash</MenuItem>
            <MenuItem value="IP_ADDRESS">IP Address</MenuItem>
            <MenuItem value="SIM_HASH">SIM Hash</MenuItem>
            <MenuItem value="IBAN_PATTERN">IBAN Pattern</MenuItem>
            <MenuItem value="EMAIL_DOMAIN">Email Domain</MenuItem>
            <MenuItem value="PHONE_PREFIX">Phone Prefix</MenuItem>
          </TextField>
          <TextField
            fullWidth
            label={t('btin.queryHash')}
            value={queryHash}
            onChange={(e) => setQueryHash(e.target.value)}
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={isLoading || !queryHash}
          >
            {t('btin.search')}
          </Button>
        </Box>

        {data && data.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Results ({data.length})
            </Typography>
            {data.map((entry) => (
              <Paper key={entry.id} sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                <Typography><strong>Hash:</strong> {entry.valueHash}</Typography>
                <Typography><strong>Reports:</strong> {entry.reportCount}</Typography>
                <Typography><strong>Confidence:</strong> {(entry.confidence * 100).toFixed(0)}%</Typography>
              </Paper>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default BTINSearchPage;
