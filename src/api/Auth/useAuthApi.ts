import { useMutation } from "@tanstack/react-query";
import { authApi } from "./authApi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addUserCredential } from "@/store/slices/userCredentialSlice";
import { addLoginError, clearLoginError } from "@/store/slices/errorHandleData";
import { useCookies } from "@/hooks/general/useCookies";
import { PROTECTED_ROUTES_PATHS } from "@/routes/protectedRoutes";
import type { RootState } from "@/store";

export const useAuthApi = () => {
  const { setCookie } = useCookies();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const exError: any = useSelector((state: RootState) => state.loginError)

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (response) => {
      // Set token in cookie
      setCookie("token", response?.data?.token!);
      // Update Redux store
      dispatch(addUserCredential({ user: response?.data?.user! }));
      dispatch(clearLoginError());
      // Redirect to onboarding
      navigate(PROTECTED_ROUTES_PATHS.DASHBOARD.path);
    },
    onError: (error) => {
      console.error("Login failed:", error);
      // console.log("hjklnk", exError)

      if (exError.loginError) {
        dispatch(addLoginError({ noOfAttempts: exError.loginError.noOfAttempts + 1, timestamp: new Date() }));
      } else {
        dispatch(addLoginError({ noOfAttempts: 1, timestamp: new Date() }));
      }
    },
  });

  // Sign up mutation
  const signUpMutation = useMutation({
    mutationFn: authApi.signUp,
    onSuccess: async (response) => {
      // Set token in cookie
      setCookie("token", response.data!.token!);
      // Update Redux store
      dispatch(addUserCredential({ user: response.data!.user! }));
      // Redirect to onboarding
      navigate(PROTECTED_ROUTES_PATHS.DASHBOARD.path);
    },
    onError: (error) => {
      console.error("Sign up failed:", error);
    },
  });

  // Get user info mutation
  const getUserInfoMutation = useMutation({
    mutationFn: authApi.getUserInfo,
    onSuccess: (response) => {
      console.log("Get user info success:", response);
    },
    onError: (error) => {
      console.error("Get user info failed:", error);
    },
  });

  // Forgot password mutation
  const forgotPasswordMutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (response) => {
      console.log("Forgot password success:", response);
    },
    onError: (error) => {
      console.error("Forgot password failed:", error);
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: ({
      token,
      newPassword,
    }: {
      token: string;
      newPassword: string;
    }) => authApi.resetPassword(token, newPassword),
    onSuccess: (response) => {
      console.log("Reset password success:", response);
    },
    onError: (error) => {
      console.error("Reset password failed:", error);
    },
  });

  return {
    // Mutations
    login: loginMutation.mutateAsync,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    resetPassword: resetPasswordMutation.mutateAsync,
    signUp: signUpMutation.mutateAsync,
    getUserInfo: getUserInfoMutation.mutateAsync,

    // Loading states
    isLoading: loginMutation.isPending,
    isForgotPasswordLoading: forgotPasswordMutation.isPending,
    isResetPasswordLoading: resetPasswordMutation.isPending,
    isSignUpLoading: signUpMutation.isPending,
    // errors
    error: loginMutation.error,
    forgotPasswordError: forgotPasswordMutation.error,
    resetPasswordError: resetPasswordMutation.error,
    signUpError: signUpMutation.error,
  };
};
