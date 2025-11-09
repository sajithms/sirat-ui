import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Grid,
  IconButton,
  Paper,
  Stack,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Close } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { FraudCase } from '@/types';
import {
  useApproveCaseMutation,
  useRejectCaseMutation,
  useRequestInfoMutation,
} from '@/services/casesApi';
import { toast } from '@/hooks/use-toast';

interface CaseDetailsDrawerProps {
  open: boolean;
  fraudCase?: FraudCase;
  onClose: () => void;
  enableActions?: boolean;
}

const formatDateTime = (value?: string) =>
  value ? new Date(value).toLocaleString() : '—';

const formatAmount = (amount?: string, currency?: string) => {
  if (!amount) {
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

const Field = ({ label, value }: { label: string; value?: ReactNode }) => {
  const renderValue = () => {
    if (value === undefined || value === null || value === '') {
      return (
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          —
        </Typography>
      );
    }

    if (typeof value === 'string' || typeof value === 'number') {
      return (
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {value}
        </Typography>
      );
    }

    return <Box>{value}</Box>;
  };

  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      {renderValue()}
    </Box>
  );
};

const ChipList = ({ values }: { values?: string[] }) => {
  if (!values || values.length === 0) {
    return <Typography variant="body2" color="text.secondary">—</Typography>;
  }

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {values.map((value) => (
        <Chip key={value} size="small" label={value} sx={{ mb: 1 }} />
      ))}
    </Stack>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box sx={{ mb: 3 }}>
    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
      {title}
    </Typography>
    <Paper variant="outlined" sx={{ p: 2 }}>{children}</Paper>
  </Box>
);

type ActionType = 'APPROVE' | 'REJECT' | 'REQUEST_INFO';

const CaseDetailsDrawer = ({
  open,
  onClose,
  fraudCase,
  enableActions = false,
}: CaseDetailsDrawerProps) => {
  const { t } = useTranslation();
  const report = fraudCase?.message?.FrdrRpt;
  const extension = report?.SplmtryData?.[0]?.Envlp?.FrdrXtnsn;
  const txInfo = extension?.TxInf;
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [notes, setNotes] = useState('');

  const [approveCase, { isLoading: approving }] = useApproveCaseMutation();
  const [rejectCase, { isLoading: rejecting }] = useRejectCaseMutation();
  const [requestInfoCase, { isLoading: requestingInfo }] = useRequestInfoMutation();

  useEffect(() => {
    if (!open) {
      setActionType(null);
      setNotes('');
    }
  }, [open]);

  const actionMeta = useMemo(() => {
    if (!actionType) return null;
    const map: Record<ActionType, { title: string; description: string; success: string; color: 'success' | 'error' | 'info'; actionLabel: string }> = {
      APPROVE: {
        title: t('cases.dialog.approveTitle'),
        description: t('cases.dialog.approveDescription'),
        success: t('cases.toast.approveSuccess'),
        color: 'success',
        actionLabel: t('cases.approve'),
      },
      REJECT: {
        title: t('cases.dialog.rejectTitle'),
        description: t('cases.dialog.rejectDescription'),
        success: t('cases.toast.rejectSuccess'),
        color: 'error',
        actionLabel: t('cases.reject'),
      },
      REQUEST_INFO: {
        title: t('cases.dialog.requestInfoTitle'),
        description: t('cases.dialog.requestInfoDescription'),
        success: t('cases.toast.requestInfoSuccess'),
        color: 'info',
        actionLabel: t('cases.requestInfo'),
      },
    };
    return map[actionType];
  }, [actionType, t]);

  const isSubmitting = approving || rejecting || requestingInfo;
  const showActions = enableActions && fraudCase?.status === 'PENDING';

  const handleAction = async () => {
    if (!fraudCase || !actionType || !notes.trim()) {
      return;
    }
    try {
      const payload = { id: fraudCase.id, notes: notes.trim() };
      if (actionType === 'APPROVE') {
        await approveCase(payload).unwrap();
      } else if (actionType === 'REJECT') {
        await rejectCase(payload).unwrap();
      } else {
        await requestInfoCase(payload).unwrap();
      }
      toast({
        title: actionMeta?.success || t('cases.toast.successFallback'),
        description: t('cases.toast.updated', { id: fraudCase.id }),
      });
      setActionType(null);
      setNotes('');
      onClose();
    } catch (error) {
      toast({
        title: t('cases.toast.error'),
        description:
          error instanceof Error
            ? error.message
            : t('cases.toast.errorDescription'),
      });
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 480, md: 640 },
          borderTopLeftRadius: 16,
          borderBottomLeftRadius: 16,
          top: { xs: 56, sm: 64 },
          height: { xs: 'calc(100% - 56px)', sm: 'calc(100% - 64px)' },
        },
      }}
    >
      <Box sx={{ p: 3, height: '100%', overflowY: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              {t('cases.detailTitle')}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {report?.GrpHdr.MsgId || fraudCase?.id}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {fraudCase?.bankName}
            </Typography>
          </Box>
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>

        <Stack direction="row" spacing={1} sx={{ mt: 2, mb: 3 }}>
          {fraudCase?.status && (
            <Chip label={`${t('cases.fields.caseStatus')}: ${fraudCase.status}`} size="small" color="primary" />
          )}
          {report?.FrdrDtls?.FrdrSts && (
            <Chip label={`${t('cases.fields.frdrStatus')}: ${report.FrdrDtls.FrdrSts}`} size="small" variant="outlined" />
          )}
        </Stack>

        <Section title={t('cases.sections.overview')}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.messageId')} value={report?.GrpHdr.MsgId} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.creationTime')} value={formatDateTime(report?.GrpHdr.CreDtTm)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field
                label={t('cases.fields.reportingInstitution')}
                value={report?.GrpHdr.InstgAgt?.FinInstnId?.Othr?.Id}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.customersAffected')} value={String(report?.FrdrDtls?.FinImpct?.NbOfCstmrAfd || '—')} />
            </Grid>
          </Grid>
        </Section>

        <Section title={t('cases.sections.originalPayment')}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.originalMsgId')} value={report?.OrgnlGrpInf?.OrgnlMsgId} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.originalMsgName')} value={report?.OrgnlGrpInf?.OrgnlMsgNmId} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.originalTimestamp')} value={formatDateTime(report?.OrgnlGrpInf?.OrgnlCreDtTm)} />
            </Grid>
          </Grid>
        </Section>

        <Section title={t('cases.sections.fraudTypology')}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.fraudTypeCode')} value={report?.FrdrDtls?.FrdrTp?.Cd} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.fraudTypeDesc')} value={report?.FrdrDtls?.FrdrTp?.Desc} />
            </Grid>
            <Grid item xs={12}>
              <Field
                label={t('cases.fields.financialAmount')}
                value={formatAmount(report?.FrdrDtls?.FinImpct?.Amt?.Amt, report?.FrdrDtls?.FinImpct?.Amt?.Ccy)}
              />
            </Grid>
          </Grid>
        </Section>

        <Section title={t('cases.sections.identifiers')}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Field label={t('cases.fields.hashedAccounts')} value={<ChipList values={report?.FrdrDtls?.FrdrIdr?.HshdAcct} />} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.hashedCards')} value={<ChipList values={report?.FrdrDtls?.FrdrIdr?.HshdCardNb} />} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.hashedPhones')} value={<ChipList values={report?.FrdrDtls?.FrdrIdr?.HshdPhneNb} />} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.hashedEmails')} value={<ChipList values={report?.FrdrDtls?.FrdrIdr?.HshdEmail} />} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.deviceIds')} value={<ChipList values={report?.FrdrDtls?.FrdrIdr?.DevId} />} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.ipAddresses')} value={<ChipList values={report?.FrdrDtls?.FrdrIdr?.IPAdr} />} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.urls')} value={<ChipList values={report?.FrdrDtls?.FrdrIdr?.URL} />} />
            </Grid>
          </Grid>
        </Section>

        <Section title={t('cases.sections.geography')}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.originCountry')} value={report?.FrdrDtls?.OrgnCtry} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.destinationCountry')} value={report?.FrdrDtls?.DstnCtry} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.originDomain')} value={report?.FrdrDtls?.InstDomnOrgn} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.destinationDomain')} value={report?.FrdrDtls?.InstDomnDstn} />
            </Grid>
          </Grid>
        </Section>

        <Section title={t('cases.sections.evidence')}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Field label={t('cases.fields.evidenceTypes')} value={<ChipList values={report?.FrdrDtls?.EvdncInf?.EvdncTp} />} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.evidenceRefs')} value={<ChipList values={report?.FrdrDtls?.EvdncInf?.EvdncRef} />} />
            </Grid>
          </Grid>
        </Section>

        <Section title={t('cases.sections.paymentContext')}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Field
                label={t('cases.fields.transactionAmount')}
                value={formatAmount(txInfo?.InstdAmt?.Amt, txInfo?.InstdAmt?.Ccy)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.paymentChannel')} value={txInfo?.Chnl} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.paymentPurpose')} value={txInfo?.PmtTpInf?.CtgyPurp?.Cd} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label={t('cases.fields.transactionCurrency')} value={txInfo?.InstdAmt?.Ccy} />
            </Grid>
            <Grid item xs={12}>
              <Field label={t('cases.fields.remittanceInfo')} value={txInfo?.RmtInf?.Ustrd} />
            </Grid>
          </Grid>
        </Section>

        <Section title={t('cases.sections.isoMapping')}>
          <Field label={t('cases.fields.isoFields')} value={<ChipList values={extension?.ISO20022MappedFlds} />} />
        </Section>

        <Divider sx={{ my: 2 }} />
        <Typography variant="caption" color="text.secondary">
          {t('cases.footer.isoNote')}
        </Typography>

        {showActions && (
          <>
            <Divider sx={{ my: 3 }} />
            <Box>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                {t('cases.dialog.actionsTitle')}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button
                  variant="outlined"
                  color="info"
                  onClick={() => setActionType('REQUEST_INFO')}
                >
                  {t('cases.requestInfo')}
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => setActionType('REJECT')}
                >
                  {t('cases.reject')}
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  onClick={() => setActionType('APPROVE')}
                >
                  {t('cases.approve')}
                </Button>
              </Stack>
            </Box>
          </>
        )}
      </Box>

      <Dialog
        open={Boolean(actionType)}
        onClose={() => {
          if (!isSubmitting) {
            setActionType(null);
            setNotes('');
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{actionMeta?.title}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {actionMeta?.description}
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label={t('cases.dialog.notesLabel')}
            placeholder={t('cases.dialog.notesPlaceholder')}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            disabled={isSubmitting}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionType(null)} disabled={isSubmitting}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="contained"
            color={actionMeta?.color}
            onClick={handleAction}
            disabled={!notes.trim() || isSubmitting}
          >
            {isSubmitting ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              actionMeta?.actionLabel
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Drawer>
  );
};

export default CaseDetailsDrawer;
