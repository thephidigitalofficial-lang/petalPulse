import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { cartOpen: false, wishlistOpen: false },
  reducers: {
    openCart: (state) => { state.cartOpen = true; },
    closeCart: (state) => { state.cartOpen = false; },
    openWishlist: (state) => { state.wishlistOpen = true; },
    closeWishlist: (state) => { state.wishlistOpen = false; },
  },
});

export const { openCart, closeCart, openWishlist, closeWishlist } = uiSlice.actions;
export default uiSlice.reducer;
