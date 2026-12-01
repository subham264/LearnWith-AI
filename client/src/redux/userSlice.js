import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "User",
  initialState: {
    userData: null,
    authLoading: true,
  },
  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload;
      state.authLoading = false;
    },
    setAuthLoading: (state, action) => {
      state.authLoading = action.payload;
    },
    updateCredits: (state, action) => {
      if (state.userData) state.userData.credits = action.payload;
    },
  },
});

export const { setUserData, setAuthLoading, updateCredits } = userSlice.actions;
export default userSlice.reducer;
