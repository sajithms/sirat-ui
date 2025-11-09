import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from './authSlice';
import uiReducer from './uiSlice';
import { authApi } from '@/services/authApi';
import { banksApi } from '@/services/banksApi';
import { casesApi } from '@/services/casesApi';
import { rulesApi } from '@/services/rulesApi';
import { scoringApi } from '@/services/scoringApi';
import { btinApi } from '@/services/btinApi';
import { auditApi } from '@/services/auditApi';
import { analyticsApi } from '@/services/analyticsApi';
import { masterDataApi } from '@/services/masterDataApi';

const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['refreshToken', 'user'],
};

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  ui: uiReducer,
  [authApi.reducerPath]: authApi.reducer,
  [banksApi.reducerPath]: banksApi.reducer,
  [casesApi.reducerPath]: casesApi.reducer,
  [rulesApi.reducerPath]: rulesApi.reducer,
  [scoringApi.reducerPath]: scoringApi.reducer,
  [btinApi.reducerPath]: btinApi.reducer,
  [auditApi.reducerPath]: auditApi.reducer,
  [analyticsApi.reducerPath]: analyticsApi.reducer,
  [masterDataApi.reducerPath]: masterDataApi.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(
      authApi.middleware,
      banksApi.middleware,
      casesApi.middleware,
      rulesApi.middleware,
      scoringApi.middleware,
      btinApi.middleware,
      auditApi.middleware,
      analyticsApi.middleware,
      masterDataApi.middleware
    ),
});

export const persistor = persistStore(store);

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof rootReducer>;
