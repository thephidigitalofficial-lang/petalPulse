import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';
import { authApi } from './services/authApi';
import { productsApi } from './services/productsApi';
import { cartApi } from './services/cartApi';
import { wishlistApi } from './services/wishlistApi';
import { paymentConfigApi } from './services/paymentConfigApi';
import { bookingApi } from './services/bookingApi';
import { ordersApi } from './services/ordersApi';
import { addOnsApi } from './services/addOnsApi';
import { categoriesApi } from './services/categoriesApi';
import { addressApi } from './services/addressApi';
import { profileApi } from './services/profileApi';
import { remindersApi } from './services/remindersApi';
import { refundsApi } from './services/refundsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    [authApi.reducerPath]: authApi.reducer,
    [productsApi.reducerPath]: productsApi.reducer,
    [cartApi.reducerPath]: cartApi.reducer,
    [wishlistApi.reducerPath]: wishlistApi.reducer,
    [paymentConfigApi.reducerPath]: paymentConfigApi.reducer,
    [bookingApi.reducerPath]: bookingApi.reducer,
    [ordersApi.reducerPath]: ordersApi.reducer,
    [addOnsApi.reducerPath]: addOnsApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    [addressApi.reducerPath]: addressApi.reducer,
    [profileApi.reducerPath]: profileApi.reducer,
    [remindersApi.reducerPath]: remindersApi.reducer,
    [refundsApi.reducerPath]: refundsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      productsApi.middleware,
      cartApi.middleware,
      wishlistApi.middleware,
      paymentConfigApi.middleware,
      bookingApi.middleware,
      ordersApi.middleware,
      addOnsApi.middleware,
      categoriesApi.middleware,
      addressApi.middleware,
      profileApi.middleware,
      remindersApi.middleware,
      refundsApi.middleware,
    ),
});
