import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useAuthApi } from "@/api/Auth/useAuthApi";
import { PROTECTED_ROUTES_PATHS } from "@/routes/protectedRoutes";
import {
  loginSchema,
  signupSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  type LoginFormData,
  type SignupFormData,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
} from "@/validations/authSchemas";
import { errorToast, extractQueryParams, successToast } from "@/utils";
import type { SignUpRequestType } from "@/types";
import type { IApiError } from "@/types/common/apiTypes";
import { useSelector } from "react-redux";
import type { RootState } from "@/store";


export const useAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const exError: any = useSelector((state: RootState) => state.loginError)
  // const searchParams = useSearchParams();
  const authApi = useAuthApi();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showCaptchaModal, setShowCaptchaModal] = useState(false);
  const [pendingLoginData, setPendingLoginData] = useState<LoginFormData | null>(null);

  console.log("params >>", extractQueryParams());

  // Login form
  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      handle: "",
      password: "",
    },
  });

  // Signup form
  const signupForm = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      businessName: "",
    },
  });

  // Forgot password form
  const forgotPasswordForm = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  // Reset password form
  const resetPasswordForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Handle captcha verification
  const handleCaptchaVerify = (token: string) => {
    setShowCaptchaModal(false);

    // Proceed with login after captcha verification
    if (pendingLoginData) {
      proceedWithLogin(pendingLoginData, token);
    }
  };

  // Proceed with login after captcha verification
  const proceedWithLogin = async (data: LoginFormData, token: string) => {
    try {
      // Here you can send the captcha token to your backend for verification
      // For now, we'll just proceed with the login
      console.log("Captcha token:", token);
      await authApi.login(data);
      successToast("Login successful");
      navigate(PROTECTED_ROUTES_PATHS.DASHBOARD.path);

      // Reset states
      setPendingLoginData(null);
    } catch (error: unknown) {
      console.log("error >>>>>>>>");
      const apiError = error as IApiError;
      errorToast(
        apiError?.message ||
        "Login failed. Please check your credentials and try again."
      );
    }
  };

  // Handle login
  const handleLogin = async (data: LoginFormData) => {
    try {
      // check if no of attempts is greater than 7 then check the time different with current one is 5 mins
      if (exError.loginError) {
        // const timeDiff = new Date(exError.loginError.timestamp).getTime() - new Date().getTime();
        // if (timeDiff < 1000 * 60 * 5 && exError.loginError.noOfAttempts >= 7) {
        //   throw new Error(`Too many attempts. Please try again after ${Math.floor((1000 * 60 * 5 - timeDiff) / 1000)/60} minutes`);
        // }
        const MAX_ATTEMPTS = 7;
        const LOCK_TIME_MS = 1000 * 60 * 5; // 5 minutes

        if (exError?.loginError?.timestamp && exError?.loginError?.noOfAttempts >= MAX_ATTEMPTS) {
          const lastAttemptTime = new Date(exError.loginError.timestamp).getTime();
          const currentTime = Date.now();
          const timeDiff = currentTime - lastAttemptTime; // time since last attempt

          if (timeDiff < LOCK_TIME_MS) {
            const remainingMs = LOCK_TIME_MS - timeDiff;
            const remainingMinutes = (remainingMs / 1000 / 60).toFixed(1);
            throw new Error(`Too many attempts. Please try again after ${remainingMinutes} minutes`);
          }
        }
        // If no of attempts is >= 5, show captcha modal
        if (exError.loginError.noOfAttempts >= 5) {
          console.log("captcha active");
          setPendingLoginData(data);
          setShowCaptchaModal(true);
          return;
        }
      }


      await authApi.login(data);
      successToast("Login successful");
      navigate(PROTECTED_ROUTES_PATHS.DASHBOARD.path);
    } catch (error: unknown) {
      console.log("error >>>>>>>>");
      const apiError = error as IApiError;
      errorToast(
        apiError?.message ||
        "Login failed. Please check your credentials and try again."
      );
    }
  };

  // Handle signup
  const handleSignup = async (data: SignupFormData) => {
    try {
      const params = extractQueryParams();
      // Remove confirmPassword from data before sending to API
      const { confirmPassword, ...signupData } = data;
      // If referral code is present in the URL, add it to the signup data
      const signupPayload = params?.ref?.length
        ? { ...signupData, referralCode: params.ref }
        : signupData;
      await authApi.signUp(signupPayload as SignUpRequestType);
      successToast("Account created successfully");
      navigate(PROTECTED_ROUTES_PATHS.DASHBOARD.path);
    } catch (error: unknown) {
      const apiError = error as IApiError;
      errorToast(apiError?.message || "Sign up failed. Please try again.");
    }
  };

  // Handle forgot password
  const handleForgotPassword = async (data: ForgotPasswordFormData) => {
    try {
      await authApi.forgotPassword(data.email);
      successToast("Reset link sent");
      navigate("/login");
    } catch (error: unknown) {
      const apiError = error as IApiError;
      errorToast(
        apiError?.message || "Failed to send reset link. Please try again."
      );
    }
  };

  // Handle reset password
  const handleResetPassword = async (data: ResetPasswordFormData) => {
    try {
      const token = location.pathname.split("/").pop(); // Extract token from URL
      if (!token) {
        throw new Error("Invalid reset token");
      }

      await authApi.resetPassword({ token, newPassword: data.password });
      successToast("Password reset successful");
      navigate("/login", {
        state: {
          message:
            "Password reset successful. Please log in with your new password.",
        },
      });
    } catch (error: unknown) {
      const apiError = error as IApiError;
      errorToast(
        apiError?.message || "Failed to reset password. Please try again."
      );
    }
  };

  // Handle Google login
  const handleGoogleLogin = async (credential: string) => {
    try {
      // TODO: Implement Google login with backend
      console.log("Google login credential:", credential);
      successToast("Google authentication");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Google login failed. Please try again or use email login.";
      errorToast(errorMessage);
    }
  };

  // Check for success message from reset password
  const checkSuccessMessage = () => {
    if (location.state && location.state.message) {
      successToast(location.state.message);
      // Clear the location state to prevent showing the message on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  };

  return {
    // Forms
    loginForm,
    signupForm,
    forgotPasswordForm,
    resetPasswordForm,

    // Form handlers
    handleLogin: loginForm.handleSubmit(handleLogin),
    handleSignup: signupForm.handleSubmit(handleSignup),
    handleForgotPassword: forgotPasswordForm.handleSubmit(handleForgotPassword),
    handleResetPassword: resetPasswordForm.handleSubmit(handleResetPassword),
    handleGoogleLogin,

    // UI state
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,

    // Captcha state and handlers
    showCaptchaModal,
    setShowCaptchaModal,
    handleCaptchaVerify,

    // Loading states
    isLoginLoading: authApi.isLoading,
    isSignUpLoading: authApi.isSignUpLoading,
    isForgotPasswordLoading: authApi.isForgotPasswordLoading,
    isResetPasswordLoading: authApi.isResetPasswordLoading,

    // Errors
    loginError: authApi.error,
    signUpError: authApi.signUpError,
    forgotPasswordError: authApi.forgotPasswordError,
    resetPasswordError: authApi.resetPasswordError,

    // Utilities
    checkSuccessMessage,
  };
};
