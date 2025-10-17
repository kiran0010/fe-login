import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LoginErrorDataType } from "@/types";
// import { errorToast } from "@/utils";
// import { getAndUpdateUserThunk } from "../thunks/userCredentialsThunks";

type AddLoginErrorActionType = {
  loginError: LoginErrorDataType | null;
};

const initialState: AddLoginErrorActionType = {
  loginError: null,
};

const loginErrorSlice = createSlice({
  name: "loginError",
  initialState,
  reducers: {
    addLoginError: (
      state,
      action: PayloadAction<LoginErrorDataType>
    ) => {
      const { noOfAttempts, timestamp } = action.payload;
      state.loginError = { noOfAttempts, timestamp };
    },

    updateLoginError: (state, action: PayloadAction<LoginErrorDataType | null>) => {
      return {
        ...state,
        loginError: action.payload,
      };
    },

    clearLoginError: (state) => {
      return {
        ...state,
        loginError: null,
      };
    },
  },
});

// actions export
export const { addLoginError, updateLoginError, clearLoginError } =
  loginErrorSlice.actions;

// reducer exports
export const loginErrorReducer = loginErrorSlice.reducer;
