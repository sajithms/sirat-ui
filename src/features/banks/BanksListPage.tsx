import { ChangeEvent, useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  DataGrid,
  GridActionsCellItem,
  GridColDef,
} from '@mui/x-data-grid';
import { Add, Delete, Edit } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import type { Bank } from '@/types';
import {
  useCreateBankMutation,
  useDeleteBankMutation,
  useGetBanksQuery,
  useUpdateBankMutation,
} from '@/services/banksApi';

type BankFormValues = {
  name: string;
  nameAr: string;
  code: string;
  status: Bank['status'];
  contactEmail: string;
  swiftCode?: string;
};

const bankStatuses: Bank['status'][] = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];

const createEmptyForm = (): BankFormValues => ({
  name: '',
  nameAr: '',
  code: '',
  status: 'ACTIVE',
  contactEmail: '',
  swiftCode: '',
});

const BanksListPage = () => {
  const { t } = useTranslation();
  const { data = [], isLoading } = useGetBanksQuery();
  const [createBank, { isLoading: isCreating }] = useCreateBankMutation();
  const [updateBank, { isLoading: isUpdating }] = useUpdateBankMutation();
  const [deleteBank, { isLoading: isDeleting }] = useDeleteBankMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [formValues, setFormValues] = useState<BankFormValues>(createEmptyForm());
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleFieldChange = useCallback(
    (field: keyof BankFormValues) =>
      (event: ChangeEvent<HTMLInputElement>) => {
        setFormValues((prev) => ({
          ...prev,
          [field]: event.target.value,
        }));
      },
    []
  );

  const handleOpenCreate = useCallback(() => {
    setSelectedBank(null);
    setFormValues(createEmptyForm());
    setFormError(null);
    setIsFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((bank: Bank) => {
    setSelectedBank(bank);
    setFormValues({
      name: bank.name,
      nameAr: bank.nameAr,
      code: bank.code,
      status: bank.status,
      contactEmail: bank.contactEmail,
      swiftCode: bank.swiftCode || '',
    });
    setFormError(null);
    setIsFormOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    if (isCreating || isUpdating) {
      return;
    }
    setIsFormOpen(false);
    setSelectedBank(null);
    setFormValues(createEmptyForm());
  }, [isCreating, isUpdating]);

  const handleSubmit = useCallback(async () => {
    setFormError(null);
    const payload = {
      name: formValues.name.trim(),
      nameAr: formValues.nameAr.trim(),
      code: formValues.code.trim(),
      status: formValues.status,
      contactEmail: formValues.contactEmail.trim(),
      swiftCode: formValues.swiftCode?.trim() || undefined,
    };

    try {
      if (selectedBank) {
        await updateBank({ id: selectedBank.id, data: payload }).unwrap();
      } else {
        await createBank(payload).unwrap();
      }
      setIsFormOpen(false);
      setSelectedBank(null);
      setFormValues(createEmptyForm());
    } catch (err) {
      const message =
        typeof err === 'object' && err !== null && 'data' in err
          ? (err as { data?: { error?: string } }).data?.error ?? 'Failed to save bank'
          : err instanceof Error
            ? err.message
            : 'Failed to save bank';
      setFormError(message);
    }
  }, [createBank, formValues, selectedBank, updateBank]);

  const handleOpenDelete = useCallback((bank: Bank) => {
    setSelectedBank(bank);
    setDeleteError(null);
    setIsDeleteOpen(true);
  }, []);

  const handleCloseDelete = useCallback(() => {
    if (isDeleting) {
      return;
    }
    setIsDeleteOpen(false);
    setSelectedBank(null);
  }, [isDeleting]);

  const handleConfirmDelete = useCallback(async () => {
    if (!selectedBank) {
      return;
    }
    setDeleteError(null);
    try {
      await deleteBank(selectedBank.id).unwrap();
      setIsDeleteOpen(false);
      setSelectedBank(null);
    } catch (err) {
      const message =
        typeof err === 'object' && err !== null && 'data' in err
          ? (err as { data?: { error?: string } }).data?.error ?? 'Failed to delete bank'
          : err instanceof Error
            ? err.message
            : 'Failed to delete bank';
      setDeleteError(message);
    }
  }, [deleteBank, selectedBank]);

  const columns = useMemo<GridColDef<Bank>[]>(() => [
    { field: 'code', headerName: 'Code', width: 120 },
    { field: 'name', headerName: 'Name', width: 240 },
    { field: 'nameAr', headerName: 'Name (AR)', width: 240 },
    { field: 'status', headerName: 'Status', width: 140 },
    { field: 'contactEmail', headerName: 'Contact', width: 240 },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 160,
      valueFormatter: (value) =>
        typeof value === 'string' && value
          ? new Date(value).toLocaleDateString()
          : '-',
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          key="edit"
          icon={<Edit fontSize="small" />}
          label="Edit"
          onClick={() => handleOpenEdit(params.row as Bank)}
          showInMenu
        />,
        <GridActionsCellItem
          key="delete"
          icon={<Delete fontSize="small" />}
          label="Delete"
          onClick={() => handleOpenDelete(params.row as Bank)}
          showInMenu
        />,
      ],
    },
  ], [handleOpenDelete, handleOpenEdit]);

  const isSaving = isCreating || isUpdating;

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          {t('nav.banks')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
        >
          Add Bank
        </Button>
      </Box>
      <Box sx={{ height: 600, width: '100%', mt: 3 }}>
        <DataGrid
          rows={data}
          columns={columns}
          loading={isLoading}
          disableRowSelectionOnClick
        />
      </Box>

      <Dialog
        open={isFormOpen}
        onClose={handleCloseForm}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{selectedBank ? 'Edit Bank' : 'Add Bank'}</DialogTitle>
        <DialogContent>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Bank Name"
              value={formValues.name}
              onChange={handleFieldChange('name')}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Bank Name (Arabic)"
              value={formValues.nameAr}
              onChange={handleFieldChange('nameAr')}
              required
              fullWidth
            />
            <TextField
              label="Bank Code"
              value={formValues.code}
              onChange={handleFieldChange('code')}
              required
              fullWidth
            />
            <TextField
              label="Contact Email"
              value={formValues.contactEmail}
              onChange={handleFieldChange('contactEmail')}
              required
              fullWidth
              type="email"
            />
            <TextField
              label="Status"
              value={formValues.status}
              onChange={handleFieldChange('status')}
              required
              fullWidth
              select
            >
              {bankStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="SWIFT Code"
              value={formValues.swiftCode ?? ''}
              onChange={handleFieldChange('swiftCode')}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForm} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={isSaving}
          >
            {selectedBank ? 'Save Changes' : 'Create Bank'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete Bank</DialogTitle>
        <DialogContent>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}
          <Typography>
            Are you sure you want to delete{' '}
            <strong>{selectedBank?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDelete} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={isDeleting}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BanksListPage;
