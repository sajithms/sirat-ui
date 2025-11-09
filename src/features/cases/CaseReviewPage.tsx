import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useTranslation } from 'react-i18next';
import { useGetCasesQuery } from '@/services/casesApi';
import { FraudCase } from '@/types';
import CaseDetailsDrawer from './components/CaseDetailsDrawer';

const CaseReviewPage = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetCasesQuery({ status: 'PENDING' });
  const [selectedCase, setSelectedCase] = useState<FraudCase | null>(null);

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
      width: 160,
      valueGetter: (params) =>
        resolveRow(params)?.message?.FrdrRpt?.FrdrDtls?.FrdrTp?.Cd ||
        resolveRow(params)?.fraudType ||
        '—',
    },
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
      valueFormatter: (params) => {
        const value = params?.value;
        if (!value?.amount) return '—';
        const numeric = Number(value.amount);
        const formatted = Number.isNaN(numeric)
          ? value.amount
          : numeric.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
        return value.currency ? `${formatted} ${value.currency}` : formatted;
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
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {t('nav.reviewCases')}
      </Typography>
      <Box sx={{ height: 600, width: '100%', mt: 3 }}>
        <DataGrid
          rows={data?.data || []}
          columns={columns}
          loading={isLoading}
          onRowClick={(params) => setSelectedCase(params.row as FraudCase)}
        />
      </Box>
      <CaseDetailsDrawer
        open={Boolean(selectedCase)}
        fraudCase={selectedCase || undefined}
        onClose={() => setSelectedCase(null)}
        enableActions
      />
    </Box>
  );
};

export default CaseReviewPage;
