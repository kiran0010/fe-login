# Google reCAPTCHA v3 Implementation

## Overview
This document describes the implementation of Google reCAPTCHA v3 for the login form. The captcha is activated when the user has made 5 or more failed login attempts.

## Implementation Details

### 1. Package Installation
- **Package**: `react-google-recaptcha-v3`
- Installed with: `npm install react-google-recaptcha-v3 --legacy-peer-deps`

### 2. Environment Variables
The following environment variables are configured in `.env.development`:
```
VITE_CAPTCHA_SITE_KEY=6LeRbewrAAAAAIeEn5MuyYbbRMjH_8NBhnqIW-m_
VITE_CAPTCHA_SECRET_KET=6LeRbewrAAAAAFrVue_0-19ZTRm-VMpiQxJt112e
```

**Note**: Only the `VITE_CAPTCHA_SITE_KEY` is used in the frontend. The secret key should be used on the backend for verification.

### 3. Configuration
Added the captcha site key export in `src/configs/index.ts`:
```typescript
export const CAPTCHA_SITE_KEY = import.meta.env.VITE_CAPTCHA_SITE_KEY;
```

### 4. Components Created

#### ReCaptchaModal Component (`src/components/shared/ReCaptchaModal.tsx`)
A modal component that displays when captcha verification is required.

**Features**:
- Beautiful UI with a shield icon
- "Verify I'm Human" button
- Loading state during verification
- Google reCAPTCHA privacy policy and terms links
- Uses the `GoogleReCaptchaProvider` from `react-google-recaptcha-v3`
- Executes reCAPTCHA v3 in the background (invisible challenge)

**Props**:
- `isOpen`: boolean - Controls modal visibility
- `onVerify`: (token: string) => void - Callback when captcha is verified
- `onClose`: () => void - Callback to close the modal

### 5. Hook Updates

#### useAuth Hook (`src/hooks/auth/useAuth.ts`)
Updated the authentication hook with captcha logic:

**New State**:
- `showCaptchaModal`: Controls the visibility of the captcha modal
- `pendingLoginData`: Stores login credentials while waiting for captcha verification

**New Functions**:
- `handleCaptchaVerify(token: string)`: Handles successful captcha verification
- `proceedWithLogin(data: LoginFormData, token: string)`: Proceeds with login after captcha verification

**Modified Logic in `handleLogin`**:
```typescript
// If no of attempts is >= 5, show captcha modal
if (exError.loginError.noOfAttempts >= 5) {
  console.log("captcha active");
  setPendingLoginData(data);
  setShowCaptchaModal(true);
  return;
}
```

**Exported Values**:
- `showCaptchaModal`: State for modal visibility
- `setShowCaptchaModal`: Function to control modal visibility
- `handleCaptchaVerify`: Function to handle captcha verification

### 6. Page Updates

#### LoginPage (`src/pages/public/LoginPage.tsx`)
Updated to integrate the captcha modal:

**Added Import**:
```typescript
import { ReCaptchaModal } from "@/components/shared";
```

**Destructured from useAuth**:
```typescript
const {
  // ... existing values
  showCaptchaModal,
  setShowCaptchaModal,
  handleCaptchaVerify,
} = useAuth();
```

**Added Component**:
```tsx
<ReCaptchaModal
  isOpen={showCaptchaModal}
  onVerify={handleCaptchaVerify}
  onClose={() => setShowCaptchaModal(false)}
/>
```

## Flow Diagram

```
User enters credentials and clicks "Sign in"
           ↓
Check if noOfAttempts >= 7 (with time check)
           ↓ Yes → Show error message (5 min wait)
           ↓ No
Check if noOfAttempts >= 5
           ↓ Yes → Show ReCaptcha Modal
           |        ↓
           |   User clicks "Verify I'm Human"
           |        ↓
           |   Execute reCAPTCHA v3
           |        ↓
           |   Get verification token
           |        ↓
           |   Close modal
           |        ↓
           |   Proceed with login (with token)
           ↓ No
Proceed with login (without captcha)
```

## Backend Integration

The captcha token is currently logged to the console in the `proceedWithLogin` function:
```typescript
console.log("Captcha token:", token);
```

**To integrate with your backend**:
1. Send the captcha token along with the login credentials to your backend
2. Verify the token on the backend using Google's reCAPTCHA API:
   ```
   POST https://www.google.com/recaptcha/api/siteverify
   ```
   With parameters:
   - `secret`: Your secret key (VITE_CAPTCHA_SECRET_KET)
   - `response`: The token received from the frontend
   - `remoteip`: User's IP address (optional)

3. The backend should check the verification response and proceed with authentication only if the captcha is valid.

## Testing

To test the captcha functionality:
1. Make 5 or more failed login attempts
2. On the 5th attempt, the captcha modal should appear
3. Click "Verify I'm Human" to verify
4. The modal should close and proceed with the login attempt

## Notes

- The implementation uses reCAPTCHA v3, which is invisible and provides a score-based verification
- The captcha modal appears as an overlay on top of the login form
- The user experience is smooth with proper loading states
- The modal can be closed by clicking outside or the close button
- The captcha token is generated fresh each time the user clicks "Verify I'm Human"

