import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Stack,
  Button,
  Chip,
  Divider,
  CircularProgress,
} from '@mui/material';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateCaseMutation, useSubmitCaseMutation } from '@/services/casesApi';
import { useGetMasterValuesQuery } from '@/services/masterDataApi';
import { useAppSelector } from '@/app/hooks';
import { FraudCase, FraudReportMessage, FraudType, MasterCategory } from '@/types';
import { toast } from '@/hooks/use-toast';

type DomainType = 'DOMESTIC' | 'CROSS_BORDER';
type Option = { value: string; label: string };

type CaseFormValues = {
  fraudType: string;
  fraudDescription: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  channel: string;
  finImpactAmount: string;
  finImpactCurrency: string;
  customersAffected: string;
  occurredAt: string;
  detectedAt: string;
  narrative: string;
  originalMsgId: string;
  originalMsgName: string;
  originalCreDtTm: string;
  reportingInstitutionId: string;
  originCountry: string;
  destinationCountry: string;
  instDomainOrgn: DomainType;
  instDomainDstn: DomainType;
  categoryPurpose: string;
  remittanceInfo: string;
  isoFields: string[];
  hashedAccounts: string[];
  hashedCards: string[];
  hashedPhones: string[];
  hashedEmails: string[];
  deviceIds: string[];
  ipAddresses: string[];
  urls: string[];
  evidenceTypes: string[];
  evidenceRefs: string[];
};

const defaultFraudTypeOptions: Option[] = [
  { value: 'SIM_SWAP', label: 'SIM Swap' },
  { value: 'ACCOUNT_TAKEOVER', label: 'Account Takeover' },
  { value: 'CARD_FRAUD', label: 'Card Fraud' },
  { value: 'IDENTITY_THEFT', label: 'Identity Theft' },
  { value: 'PHISHING', label: 'Phishing' },
  { value: 'MONEY_LAUNDERING', label: 'Money Laundering' },
  { value: 'UNAUTHORIZED_TRANSFER', label: 'Unauthorized Transfer' },
  { value: 'OTHER', label: 'Other / Custom' },
];

const severityOptions = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
const defaultChannelOptions: Option[] = [
  { value: 'WEB', label: 'Online Banking (WEB)' },
  { value: 'MOBILE', label: 'Mobile Banking (MBL)' },
  { value: 'BRANCH', label: 'Branch' },
  { value: 'ATM', label: 'ATM' },
  { value: 'POS', label: 'Point of Sale' },
  { value: 'OTHER', label: 'Other' },
];
const defaultCurrencyOptions: Option[] = [
  { value: 'SAR', label: 'Saudi Riyal' },
  { value: 'USD', label: 'US Dollar' },
  { value: 'GBP', label: 'British Pound' },
  { value: 'EUR', label: 'Euro' },
  { value: 'AED', label: 'UAE Dirham' },
];
const defaultCountryOptions: Option[] = [
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'US', label: 'United States' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'IN', label: 'India' },
];
const domainOptions: DomainType[] = ['DOMESTIC', 'CROSS_BORDER'];
const defaultCategoryPurposeOptions: Option[] = [
  { value: 'SUPP', label: 'Supplier Payment' },
  { value: 'SALA', label: 'Salary' },
  { value: 'TAXS', label: 'Taxes' },
  { value: 'OTHR', label: 'Other' },
];

const defaultIsoFields = [
  'GrpHdr.MsgId',
  'OrgnlGrpInf.OrgnlMsgId',
  'FrdrDtls.FrdrIdr.HshdAcct',
  'FrdrDtls.FrdrIdr.IPAdr',
];

const sectionCard = (title: string, subtitle: string) => (
  <CardHeader
    title={<Typography variant="h6">{title}</Typography>}
    subheader={<Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
  />
);

interface MultiValueInputProps {
  label: string;
  placeholder: string;
  helperText?: string;
  value: string[];
  onChange: (items: string[]) => void;
}

const MultiValueInput = ({ label, placeholder, helperText, value, onChange }: MultiValueInputProps) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (value.includes(trimmed)) {
      setInputValue('');
      return;
    }
    onChange([...value, trimmed]);
    setInputValue('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAdd();
    }
  };

  const handleDelete = (item: string) => {
    onChange(value.filter((val) => val !== item));
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>{label}</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
        <TextField
          fullWidth
          value={inputValue}
          placeholder={placeholder}
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button variant="outlined" onClick={handleAdd}>
          Add
        </Button>
      </Stack>
      {helperText && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          {helperText}
        </Typography>
      )}
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
        {value.map((item) => (
          <Chip key={item} label={item} onDelete={() => handleDelete(item)} variant="outlined" />
        ))}
        {value.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No entries yet
          </Typography>
        )}
      </Stack>
    </Box>
  );
};

const CaseSubmitPage = () => {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  const [createCase, { isLoading: savingDraft }] = useCreateCaseMutation();
  const [submitCaseMutation, { isLoading: submittingReview }] = useSubmitCaseMutation();
  const [pendingAction, setPendingAction] = useState<'draft' | 'submit' | null>(null);
  const { data: masterValues = [] } = useGetMasterValuesQuery({ active: true });
const selectPlaceholderText = t('cases.submitForm.selectPlaceholder');

  const renderValueFactory = (resolver?: (value: string) => string) => (selected: unknown) => {
    if (selected === undefined || selected === null || selected === '') {
      return (
        <Typography variant="body2" color="text.secondary">
          {selectPlaceholderText}
        </Typography>
      );
    }
    const value = String(selected);
    const resolved = resolver ? resolver(value) : value;
    return resolved;
  };

  const selectFieldSx = {
    '& .MuiSelect-select': {
      minWidth: '12rem',
    },
  };

  const buildOptions = (category: MasterCategory, fallback: Option[]) => {
    const filtered = masterValues
      .filter((item) => item.category === category && item.isActive)
      .map((item) => ({
        value: item.code,
        label: item.label || item.code,
      }));
    return filtered.length > 0 ? filtered : fallback;
  };

  const fraudTypeOptions = useMemo(
    () => buildOptions('FRAUD_TYPE', defaultFraudTypeOptions),
    [masterValues],
  ) as Option[];

  const channelOptions = useMemo(
    () => buildOptions('CHANNEL', defaultChannelOptions),
    [masterValues],
  );

  const currencyOptions = useMemo(
    () => buildOptions('CURRENCY', defaultCurrencyOptions),
    [masterValues],
  );

  const countryOptions = useMemo(
    () => buildOptions('COUNTRY', defaultCountryOptions),
    [masterValues],
  );

  const categoryPurposeOptions = useMemo(
    () => buildOptions('CATEGORY_PURPOSE', defaultCategoryPurposeOptions),
    [masterValues],
  );

  const defaultValues = useMemo<CaseFormValues>(
    () => ({
      fraudType: 'SIM_SWAP',
      fraudDescription: '',
      severity: 'MEDIUM',
      channel: 'WEB',
      finImpactAmount: '',
      finImpactCurrency: 'SAR',
      customersAffected: '1',
      occurredAt: new Date().toISOString().slice(0, 16),
      detectedAt: new Date().toISOString().slice(0, 16),
      narrative: '',
      originalMsgId: '',
      originalMsgName: 'pacs.008.001.10',
      originalCreDtTm: new Date().toISOString().slice(0, 16),
      reportingInstitutionId: user?.bankId || '',
      originCountry: 'SA',
      destinationCountry: 'SA',
      instDomainOrgn: 'DOMESTIC',
      instDomainDstn: 'DOMESTIC',
      categoryPurpose: 'SUPP',
      remittanceInfo: '',
      isoFields: defaultIsoFields,
      hashedAccounts: [],
      hashedCards: [],
      hashedPhones: [],
      hashedEmails: [],
      deviceIds: [],
      ipAddresses: [],
      urls: [],
      evidenceTypes: [],
      evidenceRefs: [],
    }),
    [user?.bankId],
  );

  const methods = useForm<CaseFormValues>({
    defaultValues,
    mode: 'onBlur',
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = methods;

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const processSubmission = async (values: CaseFormValues, mode: 'draft' | 'submit') => {
    setPendingAction(mode);
    const msgId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `msg-${Date.now()}`;
    const message: FraudReportMessage = {
      FrdrRpt: {
        GrpHdr: {
          MsgId: msgId,
          CreDtTm: new Date().toISOString(),
          InstgAgt: {
            FinInstnId: {
              Othr: {
                Id: values.reportingInstitutionId || user?.bankId || 'BANK-UNKNOWN',
              },
            },
          },
        },
        OrgnlGrpInf: {
          OrgnlMsgId: values.originalMsgId,
          OrgnlMsgNmId: values.originalMsgName,
          OrgnlCreDtTm: values.originalCreDtTm,
        },
        FrdrDtls: {
          FrdrTp: {
            Cd: values.fraudType,
            Desc: values.fraudDescription || values.narrative.slice(0, 140),
          },
          FrdrIdr: {
            HshdAcct: values.hashedAccounts,
            HshdCardNb: values.hashedCards,
            HshdPhneNb: values.hashedPhones,
            HshdEmail: values.hashedEmails,
            DevId: values.deviceIds,
            IPAdr: values.ipAddresses,
            URL: values.urls,
          },
          OrgnCtry: values.originCountry,
          DstnCtry: values.destinationCountry,
          InstDomnOrgn: values.instDomainOrgn,
          InstDomnDstn: values.instDomainDstn,
          FinImpct: {
            Amt: {
              Amt: values.finImpactAmount || '0',
              Ccy: values.finImpactCurrency,
            },
            NbOfCstmrAfd: Number(values.customersAffected) || undefined,
          },
          EvdncInf: {
            EvdncTp: values.evidenceTypes,
            EvdncRef: values.evidenceRefs,
          },
          FrdrSts: 'DRAFT',
        },
        SplmtryData: [
          {
            PlcAndNm: 'frdr.001.001.01/FrdrDtls',
            Envlp: {
              FrdrXtnsn: {
                RptgInst: {
                  InstId: values.reportingInstitutionId || user?.bankId || 'BANK-UNKNOWN',
                  InstTp: 'BANK',
                },
                TxInf: {
                  InstdAmt: {
                    Amt: values.finImpactAmount || '0',
                    Ccy: values.finImpactCurrency,
                  },
                  Chnl:
                    values.channel === 'MOBILE'
                      ? 'MBL'
                      : values.channel === 'WEB'
                        ? 'ONLN'
                        : values.channel === 'ATM'
                          ? 'ATM'
                          : values.channel === 'BRANCH'
                            ? 'BRCH'
                            : values.channel === 'POS'
                              ? 'POS'
                              : 'ONLN',
                  PmtTpInf: {
                    CtgyPurp: {
                      Cd: values.categoryPurpose,
                    },
                  },
                  RmtInf: {
                    Ustrd: values.remittanceInfo,
                  },
                },
                ISO20022MappedFlds: values.isoFields,
              },
            },
          },
        ],
      },
    };

    const payload: Partial<FraudCase> = {
      bankId: user?.bankId || '',
      bankName: user?.bankName || '',
      fraudType: (values.fraudType as FraudType) || 'OTHER',
      severity: values.severity,
      amount: Number(values.finImpactAmount) || undefined,
      currency: values.finImpactCurrency,
      occurredAt: values.occurredAt,
      detectedAt: values.detectedAt,
      narrative: values.narrative,
      channel: (values.channel as FraudCase['channel']) || 'WEB',
      submittedBy: user?.id || 'current-user',
      message,
    };

    try {
      const createdCase = await createCase(payload).unwrap();

      if (mode === 'submit') {
        await submitCaseMutation(createdCase.id).unwrap();
        toast({
          title: t('cases.submitForm.submitSuccessTitle'),
          description: t('cases.submitForm.submitSuccessDescription'),
        });
      } else {
        toast({
          title: t('cases.submitForm.successTitle'),
          description: t('cases.submitForm.successDescription'),
        });
      }

      reset(defaultValues);
    } catch (error) {
      toast({
        title: t('cases.submitForm.errorTitle'),
        description:
          error instanceof Error ? error.message : t('cases.submitForm.errorDescription'),
      });
    } finally {
      setPendingAction(null);
    }
  };

  const textFieldProps = (name: keyof CaseFormValues) => ({
    ...register(name, { required: t('cases.submitForm.required') || 'Required' }),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message as string | undefined,
  });

  const handleSaveDraft = handleSubmit((values) => processSubmission(values, 'draft'));
  const handleSubmitForReview = handleSubmit((values) => processSubmission(values, 'submit'));

  const isProcessing = Boolean(pendingAction);

  return (
    <FormProvider {...methods}>
      <Box>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          {t('cases.submit')}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {t('cases.submitForm.intro')}
        </Typography>

        <form onSubmit={handleSaveDraft} noValidate>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Card sx={{ mb: 3 }}>
                {sectionCard(t('cases.submitForm.sections.caseOverview'), t('cases.submitForm.sections.caseOverviewHint'))}
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.fraudType')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory((value) => {
                            const option = fraudTypeOptions.find((item) => item.value === value);
                            return option?.label || value;
                          }),
                        }}
                        {...textFieldProps('fraudType')}
                      >
                        {fraudTypeOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.severity')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory(),
                        }}
                        {...textFieldProps('severity')}
                      >
                        {severityOptions.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.channel')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory((value) => {
                            const option = channelOptions.find((item) => item.value === value);
                            return option?.label || value;
                          }),
                        }}
                        {...textFieldProps('channel')}
                      >
                        {channelOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('cases.submitForm.originalMsgId')}
                        {...textFieldProps('originalMsgId')}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label={t('cases.submitForm.originalMsgName')}
                        {...textFieldProps('originalMsgName')}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="datetime-local"
                        label={t('cases.submitForm.originalTimestamp')}
                        InputLabelProps={{ shrink: true }}
                        {...textFieldProps('originalCreDtTm')}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('cases.submitForm.fraudDescription')}
                        multiline
                        minRows={2}
                        {...register('fraudDescription')}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('cases.submitForm.reportingInstitution')}
                        {...textFieldProps('reportingInstitutionId')}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card sx={{ mb: 3 }}>
                {sectionCard(t('cases.submitForm.sections.transactionContext'), t('cases.submitForm.sections.transactionContextHint'))}
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="datetime-local"
                        label={t('cases.submitForm.occurredAt')}
                        InputLabelProps={{ shrink: true }}
                        {...textFieldProps('occurredAt')}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        type="datetime-local"
                        label={t('cases.submitForm.detectedAt')}
                        InputLabelProps={{ shrink: true }}
                        {...textFieldProps('detectedAt')}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label={t('cases.submitForm.financialAmount')}
                        type="number"
                        inputProps={{ min: 0, step: '0.01' }}
                        {...textFieldProps('finImpactAmount')}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.currency')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory((value) => {
                            const option = currencyOptions.find((item) => item.value === value);
                            return option?.label || value;
                          }),
                        }}
                        {...textFieldProps('finImpactCurrency')}
                      >
                        {currencyOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label={t('cases.submitForm.customersAffected')}
                        type="number"
                        inputProps={{ min: 0, step: 1 }}
                        {...textFieldProps('customersAffected')}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.originCountry')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory((value) => {
                            const option = countryOptions.find((item) => item.value === value);
                            return option?.label || value;
                          }),
                        }}
                        {...textFieldProps('originCountry')}
                      >
                        {countryOptions.map((country) => (
                          <MenuItem key={country.value} value={country.value}>
                            {country.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.destinationCountry')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory((value) => {
                            const option = countryOptions.find((item) => item.value === value);
                            return option?.label || value;
                          }),
                        }}
                        {...textFieldProps('destinationCountry')}
                      >
                        {countryOptions.map((country) => (
                          <MenuItem key={country.value} value={country.value}>
                            {country.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.instDomainOrigin')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory(),
                        }}
                        {...textFieldProps('instDomainOrgn')}
                      >
                        {domainOptions.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.instDomainDestination')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory(),
                        }}
                        {...textFieldProps('instDomainDstn')}
                      >
                        {domainOptions.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        sx={selectFieldSx}
                        InputLabelProps={{ shrink: true }}
                        label={t('cases.submitForm.categoryPurpose')}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: renderValueFactory((value) => {
                            const option = categoryPurposeOptions.find((item) => item.value === value);
                            return option?.label || value;
                          }),
                        }}
                        {...textFieldProps('categoryPurpose')}
                      >
                        {categoryPurposeOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t('cases.submitForm.remittanceInfo')}
                        multiline
                        minRows={2}
                        {...register('remittanceInfo')}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card sx={{ mb: 3 }}>
                {sectionCard(t('cases.submitForm.sections.identifiers'), t('cases.submitForm.sections.identifiersHint'))}
                <CardContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Controller
                        name="hashedAccounts"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.hashedAccounts')}
                            placeholder="sha256:account-hash"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        name="hashedCards"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.hashedCards')}
                            placeholder="sha256:card-hash"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        name="hashedPhones"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.hashedPhones')}
                            placeholder="sha256:phone-hash"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        name="hashedEmails"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.hashedEmails')}
                            placeholder="sha256:email-hash"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        name="deviceIds"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.deviceIds')}
                            placeholder="IMEI / Device Fingerprint"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        name="ipAddresses"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.ipAddresses')}
                            placeholder="192.168.1.10"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        name="urls"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.urls')}
                            placeholder="https://fraudulent.example"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card>
                {sectionCard(t('cases.submitForm.sections.narrative'), t('cases.submitForm.sections.narrativeHint'))}
                <CardContent>
                  <TextField
                    fullWidth
                    multiline
                    minRows={5}
                    label={t('cases.submitForm.narrative')}
                    {...textFieldProps('narrative')}
                  />
                  <Divider sx={{ my: 3 }} />
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Controller
                        name="evidenceTypes"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.evidenceTypes')}
                            placeholder="CHAT_LOG"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Controller
                        name="evidenceRefs"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.evidenceRefs')}
                            placeholder="hash:sha256:file"
                            helperText={t('cases.submitForm.multiHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        name="isoFields"
                        control={control}
                        render={({ field }) => (
                          <MultiValueInput
                            label={t('cases.submitForm.isoFields')}
                            placeholder="GrpHdr.MsgId"
                            helperText={t('cases.submitForm.isoHelper')}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={4}>
              <Card sx={{ mb: 3 }}>
                {sectionCard(t('cases.submitForm.sections.reviewChecklist'), t('cases.submitForm.sections.reviewChecklistHint'))}
                <CardContent>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {t('cases.submitForm.checklistIntro')}
                  </Typography>
                  <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                    <li>{t('cases.submitForm.checklist.one')}</li>
                    <li>{t('cases.submitForm.checklist.two')}</li>
                    <li>{t('cases.submitForm.checklist.three')}</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                {sectionCard(t('cases.submitForm.sections.submit'), t('cases.submitForm.sections.submitHint'))}
                <CardContent>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {t('cases.submitForm.submitCopy')}
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button
                      variant="outlined"
                      onClick={() => reset(defaultValues)}
                      disabled={isProcessing}
                    >
                      {t('common.cancel')}
                    </Button>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleSaveDraft}
                      disabled={isProcessing}
                      startIcon={
                        pendingAction === 'draft' && (savingDraft || submittingReview) ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : undefined
                      }
                      fullWidth
                    >
                      {t('cases.submitForm.submitButton')}
                    </Button>
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={handleSubmitForReview}
                      disabled={isProcessing}
                      startIcon={
                        pendingAction === 'submit' && (savingDraft || submittingReview) ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : undefined
                      }
                      fullWidth
                    >
                      {t('cases.submitForm.submitAndSendButton')}
                    </Button>
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                    {t('cases.submitForm.submitFootnote')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </form>
      </Box>
    </FormProvider>
  );
};

export default CaseSubmitPage;
