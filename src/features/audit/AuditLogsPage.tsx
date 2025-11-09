import { Box, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useTranslation } from 'react-i18next';
import { useGetAuditLogsQuery } from '@/services/auditApi';

const AuditLogsPage = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetAuditLogsQuery({});

  const columns: GridColDef[] = [
    { field: 'userName', headerName: 'User', width: 180 },
    { field: 'action', headerName: 'Action', width: 200 },
    { field: 'entityType', headerName: 'Entity Type', width: 150 },
    { field: 'entityId', headerName: 'Entity ID', width: 180 },
    {
      field: 'timestamp',
      headerName: 'Timestamp',
      width: 200,
      valueFormatter: (params) => params ? new Date(params).toLocaleString() : '-',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('nav.audit')}
      </Typography>
      <Box sx={{ height: 600, width: '100%', mt: 3 }}>
        <DataGrid
          rows={data || []}
          columns={columns}
          loading={isLoading}
        />
      </Box>
    </Box>
  );
};

export default AuditLogsPage;
