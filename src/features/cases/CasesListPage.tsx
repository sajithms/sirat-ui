import { useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useTranslation } from 'react-i18next';
import { useGetCasesQuery } from '@/services/casesApi';
import { useAppSelector } from '@/app/hooks';
import { isCentralBankRole } from '@/common/rbac';
import { FraudCase } from '@/types';
import CaseDetailsDrawer from './components/CaseDetailsDrawer';

const StatCard = ({ label, value, helper }: { label: string; value: string | number; helper?: string }) => (
  <Card variant="outlined" sx={{ borderRadius: 3 }}>
    <CardContent>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
        {value}
      </Typography>
      {helper && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {helper}
        </Typography>
      )}
    </CardContent>
  </Card>
);

const CasesListPage = () => {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  const isCentralBank = isCentralBankRole(user?.role);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [selectedCase, setSelectedCase] = useState<FraudCase | null>(null);

  const queryStatus = statusFilter === 'ALL' ? undefined : statusFilter;
  const queryType = typeFilter === 'ALL' ? undefined : typeFilter;

  const { data, isLoading, isFetching } = useGetCasesQuery({
    bankId: isCentralBank ? undefined : user?.bankId,
    status: queryStatus,
    type: queryType,
  });

  const cases = data?.data || [];
  const currencyHint =
    cases[0]?.message?.FrdrRpt?.FrdrDtls?.FinImpct?.Amt?.Ccy ||
    cases[0]?.currency ||
    '';

  const stats = useMemo(() => {
    const accumulator = cases.reduce(
      (acc, fraudCase) => {
        if (fraudCase.status === 'PENDING') acc.pending += 1;
        if (fraudCase.status === 'APPROVED') acc.approved += 1;
        const amount =
          Number(fraudCase.message?.FrdrRpt?.FrdrDtls?.FinImpct?.Amt?.Amt) ||
          fraudCase.amount ||
          0;
        acc.totalExposure += amount;
        return acc;
      },
      { pending: 0, approved: 0, totalExposure: 0 },
    );
    return { ...accumulator, total: cases.length };
  }, [cases]);

  const formatAmount = (amount?: number | string, currency?: string) => {
    if (amount === undefined || amount === null || amount === '') {
      return '—';
    }
    const numeric = Number(amount);
    const formatted = Number.isNaN(numeric)
      ? amount
      : numeric.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
    return currency ? `${formatted} ${currency}` : formatted;
  };

  const resolveRow = (params: any): FraudCase | undefined =>
    params && typeof params === 'object' ? (params.row as FraudCase) : undefined;

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 150 },
    {
      field: 'messageId',
      headerName: t('cases.fields.messageId'),
      width: 220,
      valueGetter: (params) =>
        resolveRow(params)?.message?.FrdrRpt?.GrpHdr?.MsgId || '—',
    },
    { field: 'bankName', headerName: t('cases.bank'), width: 180 },
    {
      field: 'fraudType',
      headerName: t('cases.type'),
      width: 150,
      valueGetter: (params) =>
        resolveRow(params)?.message?.FrdrRpt?.FrdrDtls?.FrdrTp?.Cd ||
        resolveRow(params)?.fraudType ||
        '—',
    },
    { field: 'status', headerName: t('cases.status'), width: 130 },
    {
      field: 'frdrStatus',
      headerName: t('cases.fields.frdrStatus'),
      width: 130,
      valueGetter: (params) =>
        resolveRow(params)?.message?.FrdrRpt?.FrdrDtls?.FrdrSts || '—',
    },
    {
      field: 'impact',
      headerName: t('cases.fields.financialAmount'),
      width: 170,
      valueGetter: (params) => {
        const row = resolveRow(params);
        return {
          amount: row?.message?.FrdrRpt?.FrdrDtls?.FinImpct?.Amt?.Amt ?? row?.amount,
          currency:
            row?.message?.FrdrRpt?.FrdrDtls?.FinImpct?.Amt?.Ccy ?? row?.currency,
        };
      },
      valueFormatter: (params) =>
        formatAmount(params?.value?.amount, params?.value?.currency),
      sortComparator: (v1, v2) =>
        Number(v1?.amount || 0) - Number(v2?.amount || 0),
    },
    {
      field: 'route',
      headerName: t('cases.fields.route'),
      width: 140,
      valueGetter: (params) => {
        const row = resolveRow(params);
        const origin = row?.message?.FrdrRpt?.FrdrDtls?.OrgnCtry;
        const dst = row?.message?.FrdrRpt?.FrdrDtls?.DstnCtry;
        if (!origin && !dst) return '—';
        return `${origin || '??'} → ${dst || '??'}`;
      },
    },
    {
      field: 'submittedAt',
      headerName: t('cases.submittedAt'),
      width: 180,
      valueFormatter: (params) => {
        const value = params?.value as string | undefined;
        return value ? new Date(value).toLocaleString() : '—';
      },
    },
  ];

  return (
    <Box
      sx={{
        ml: { xs: -3, md: -4 },
        mr: { xs: -3, md: -4 },
        pr: { xs: 3, md: 4 },
      }}
    >
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('cases.title')}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        <StatCard label={t('cases.metrics.totalCases')} value={stats.total} />
        <StatCard label={t('cases.metrics.pendingReview')} value={stats.pending} helper={t('cases.metrics.pendingHelper')} />
        <StatCard label={t('cases.metrics.approvedCases')} value={stats.approved} />
        <StatCard
          label={t('cases.metrics.totalExposure')}
          value={formatAmount(stats.totalExposure, currencyHint)}
          helper={t('cases.metrics.exposureHelper')}
        />
      </Box>
      <Box sx={{ height: 600, width: '100%', mt: 3 }}>
        <Stack direction="row" spacing={2} sx={{ mb: 2, flexWrap: 'wrap' }}>
          <TextField
            select
            label={t('cases.filters.status')}
            size="small"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="ALL">{t('cases.filters.allStatuses')}</MenuItem>
            <MenuItem value="PENDING">{t('cases.pending')}</MenuItem>
            <MenuItem value="APPROVED">{t('cases.approved')}</MenuItem>
            <MenuItem value="REJECTED">{t('cases.rejected')}</MenuItem>
            <MenuItem value="DRAFT">{t('cases.draft')}</MenuItem>
          </TextField>
          <TextField
            select
            label={t('cases.filters.type')}
            size="small"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="ALL">{t('cases.filters.allTypes')}</MenuItem>
            <MenuItem value="SIM_SWAP">SIM_SWAP</MenuItem>
            <MenuItem value="ACCOUNT_TAKEOVER">ACCOUNT_TAKEOVER</MenuItem>
            <MenuItem value="CARD_FRAUD">CARD_FRAUD</MenuItem>
          </TextField>
        </Stack>
        <DataGrid
          rows={cases}
          columns={columns}
          loading={isLoading || isFetching}
          density="comfortable"
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          pageSizeOptions={[10, 25, 50]}
          onRowClick={(params) => setSelectedCase(params.row as FraudCase)}
        />
      </Box>
      <CaseDetailsDrawer
        open={Boolean(selectedCase)}
        fraudCase={selectedCase || undefined}
        onClose={() => setSelectedCase(null)}
      />
    </Box>
  );
};

export default CasesListPage;
