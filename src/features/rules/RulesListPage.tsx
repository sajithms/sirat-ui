import { Box, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useTranslation } from 'react-i18next';
import { useGetRulesQuery } from '@/services/rulesApi';
import { useAppSelector } from '@/app/hooks';
import { isCentralBankRole } from '@/common/rbac';

const RulesListPage = () => {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  const isCentralBank = isCentralBankRole(user?.role);

  const { data, isLoading } = useGetRulesQuery({
    bankId: isCentralBank ? undefined : user?.bankId,
  });

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 150 },
    { field: 'name', headerName: t('rules.name'), width: 250 },
    { field: 'status', headerName: t('rules.status'), width: 130 },
    { field: 'version', headerName: 'Version', width: 100 },
    { field: 'priority', headerName: t('rules.priority'), width: 100 },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 180,
      valueFormatter: (params) => params ? new Date(params).toLocaleDateString() : '-',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('rules.title')}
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

export default RulesListPage;
