import { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  IconButton,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import type { MasterCategory, MasterValue } from '@/types';
import {
  useGetMasterValuesQuery,
  useCreateMasterValueMutation,
  useUpdateMasterValueMutation,
  useDeleteMasterValueMutation,
} from '@/services/masterDataApi';
import { toast } from '@/hooks/use-toast';

const categories: { key: MasterCategory; labelKey: string }[] = [
  { key: 'FRAUD_TYPE', labelKey: 'masterData.categories.fraudType' },
  { key: 'CHANNEL', labelKey: 'masterData.categories.channel' },
  { key: 'CURRENCY', labelKey: 'masterData.categories.currency' },
  { key: 'COUNTRY', labelKey: 'masterData.categories.country' },
  { key: 'CATEGORY_PURPOSE', labelKey: 'masterData.categories.categoryPurpose' },
];

interface MasterFormValues {
  id?: string;
  category: MasterCategory;
  code: string;
  label: string;
  description?: string;
  isActive: boolean;
}

const MasterDataPage = () => {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<MasterCategory>('FRAUD_TYPE');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingValue, setEditingValue] = useState<MasterValue | null>(null);

  const { data = [], isLoading } = useGetMasterValuesQuery({ category: selectedCategory });
  const [createValue, { isLoading: creating }] = useCreateMasterValueMutation();
  const [updateValue, { isLoading: updating }] = useUpdateMasterValueMutation();
  const [deleteValue, { isLoading: deleting }] = useDeleteMasterValueMutation();

  const form = useForm<MasterFormValues>({
    defaultValues: {
      category: selectedCategory,
      code: '',
      label: '',
      description: '',
      isActive: true,
    },
  });

  const { register, handleSubmit, control, reset } = form;

  const openCreateDialog = () => {
    setEditingValue(null);
    reset({
      category: selectedCategory,
      code: '',
      label: '',
      description: '',
      isActive: true,
    });
    setDialogOpen(true);
  };

  const openEditDialog = (value: MasterValue) => {
    setEditingValue(value);
    reset({
      id: value.id,
      category: value.category,
      code: value.code,
      label: value.label,
      description: value.description,
      isActive: value.isActive,
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
  };

  const onSubmit = async (values: MasterFormValues) => {
    try {
      if (values.id) {
        await updateValue({ id: values.id, data: values }).unwrap();
        toast({
          title: t('masterData.toast.updated'),
          description: t('masterData.toast.updatedDesc'),
        });
      } else {
        await createValue(values).unwrap();
        toast({
          title: t('masterData.toast.created'),
          description: t('masterData.toast.createdDesc'),
        });
      }
      closeDialog();
    } catch (error) {
      toast({
        title: t('masterData.toast.error'),
        description: error instanceof Error ? error.message : t('masterData.toast.errorDesc'),
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteValue(id).unwrap();
      toast({
        title: t('masterData.toast.deleted'),
        description: t('masterData.toast.deletedDesc'),
      });
    } catch (error) {
      toast({
        title: t('masterData.toast.error'),
        description: error instanceof Error ? error.message : t('masterData.toast.errorDesc'),
      });
    }
  };

  const toggleActive = async (value: MasterValue) => {
    try {
      await updateValue({
        id: value.id,
        data: { isActive: !value.isActive },
      }).unwrap();
    } catch (error) {
      toast({
        title: t('masterData.toast.error'),
        description: error instanceof Error ? error.message : t('masterData.toast.errorDesc'),
      });
    }
  };

  const columns = useMemo<GridColDef[]>(
    () => [
      { field: 'code', headerName: t('masterData.table.code'), width: 160 },
      { field: 'label', headerName: t('masterData.table.label'), flex: 1, minWidth: 200 },
      {
        field: 'description',
        headerName: t('masterData.table.description'),
        flex: 1,
        minWidth: 250,
      },
      {
        field: 'isActive',
        headerName: t('masterData.table.active'),
        width: 140,
        renderCell: (params) => (
          <Switch
            checked={params.row.isActive}
            onChange={() => toggleActive(params.row as MasterValue)}
            size="small"
          />
        ),
      },
      {
        field: 'actions',
        headerName: t('masterData.table.actions'),
        width: 140,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <Stack direction="row" spacing={1}>
            <IconButton size="small" onClick={() => openEditDialog(params.row as MasterValue)}>
              <Edit fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="error"
              onClick={() => handleDelete((params.row as MasterValue).id)}
              disabled={deleting}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Stack>
        ),
      },
    ],
    [t, deleting],
  );

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        {t('masterData.title')}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {t('masterData.subtitle')}
      </Typography>

      <Card>
        <CardHeader
          title={t('masterData.cardTitle')}
          action={
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                size="small"
                value={selectedCategory}
                label={t('masterData.categoryLabel')}
                onChange={(event) => setSelectedCategory(event.target.value as MasterCategory)}
                sx={{ minWidth: 220 }}
              >
                {categories.map((category) => (
                  <MenuItem key={category.key} value={category.key}>
                    {t(category.labelKey)}
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={openCreateDialog}
              >
                {t('masterData.addValue')}
              </Button>
            </Stack>
          }
        />
        <CardContent>
          <Box sx={{ height: 520, width: '100%' }}>
            <DataGrid
              rows={data}
              columns={columns}
              getRowId={(row) => row.id}
              loading={isLoading}
              disableRowSelectionOnClick
              density="comfortable"
              localeText={{
                noRowsLabel: t('common.noData'),
              }}
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {editingValue ? t('masterData.dialog.editTitle') : t('masterData.dialog.createTitle')}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label={t('masterData.fields.category')}
              disabled={Boolean(editingValue)}
              defaultValue={selectedCategory}
              {...register('category', { required: true })}
            >
              {categories.map((category) => (
                <MenuItem key={category.key} value={category.key}>
                  {t(category.labelKey)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={t('masterData.fields.code')}
              {...register('code', { required: true })}
            />
            <TextField
              label={t('masterData.fields.label')}
              {...register('label', { required: true })}
            />
            <TextField
              label={t('masterData.fields.description')}
              {...register('description')}
              multiline
              minRows={2}
            />
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Stack direction="row" spacing={1} alignItems="center">
                  <Switch checked={field.value} onChange={(_, checked) => field.onChange(checked)} />
                  <Typography variant="body2">{t('masterData.fields.active')}</Typography>
                </Stack>
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>{t('common.cancel')}</Button>
          <Button
            variant="contained"
            onClick={handleSubmit(onSubmit)}
            disabled={creating || updating}
          >
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MasterDataPage;
