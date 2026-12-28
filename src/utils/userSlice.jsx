import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    data: null,
    authChecked: false,
  },
  reducers: {
    addUser: (state, action) => {
      state.data = action.payload;
      state.authChecked = true;
    },
    removeUser: (state) => {
      state.data = null;
      state.authChecked = true;
    },
    setAuthChecked: (state, action) => {
      state.authChecked = Boolean(action.payload);
    },
  },
});

export const { addUser, removeUser, setAuthChecked } = userSlice.actions;
export default userSlice.reducer;
