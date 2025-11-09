import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  language: 'en' | 'ar';
  sidebarOpen: boolean;
  confirmDialog: {
    open: boolean;
    title: string;
    message: string;
    onConfirm?: () => void;
  };
}

const initialState: UIState = {
  language: 'en',
  sidebarOpen: true,
  confirmDialog: {
    open: false,
    title: '',
    message: '',
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<'en' | 'ar'>) => {
      state.language = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    openConfirmDialog: (
      state,
      action: PayloadAction<{ title: string; message: string }>
    ) => {
      state.confirmDialog = { ...action.payload, open: true };
    },
    closeConfirmDialog: (state) => {
      state.confirmDialog = { ...initialState.confirmDialog };
    },
  },
});

export const {
  setLanguage,
  toggleSidebar,
  openConfirmDialog,
  closeConfirmDialog,
} = uiSlice.actions;
export default uiSlice.reducer;
