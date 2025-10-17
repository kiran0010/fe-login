import { useState } from "react";
import {
  GoogleReCaptchaProvider,
  useGoogleReCaptcha,
} from "react-google-recaptcha-v3";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CAPTCHA_SITE_KEY } from "@/configs";
import { Shield } from "lucide-react";

interface ReCaptchaModalProps {
  isOpen: boolean;
  onVerify: (token: string) => void;
  onClose: () => void;
}

const ReCaptchaContent = ({ onVerify }: { onVerify: (token: string) => void }) => {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    if (!executeRecaptcha) {
      console.error("Execute recaptcha not yet available");
      return;
    }

    setIsVerifying(true);
    try {
      const token = await executeRecaptcha("login");
      onVerify(token);
    } catch (error) {
      console.error("ReCaptcha verification failed:", error);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center py-8">
        <div className="mb-6 p-4 bg-blue-50 rounded-full">
          <Shield className="h-16 w-16 text-blue-600" />
        </div>
        <p className="text-center text-gray-600 mb-2">
          We need to verify that you're not a robot
        </p>
        <p className="text-center text-sm text-gray-500">
          Multiple login attempts have been detected
        </p>
      </div>

      <Button
        onClick={handleVerify}
        disabled={isVerifying}
        className="w-full bg-blue-600 hover:bg-blue-700"
      >
        {isVerifying ? "Verifying..." : "Verify I'm Human"}
      </Button>

      <div className="text-xs text-center text-gray-500">
        This site is protected by reCAPTCHA and the Google{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          Terms of Service
        </a>{" "}
        apply.
      </div>
    </div>
  );
};

export const ReCaptchaModal = ({ isOpen, onVerify, onClose }: ReCaptchaModalProps) => {
  if (!CAPTCHA_SITE_KEY) {
    console.error("CAPTCHA_SITE_KEY is not defined");
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">Security Verification</DialogTitle>
        </DialogHeader>
        <p className="text-center text-sm text-gray-500">
          Please complete the verification to continue
        </p>
        <GoogleReCaptchaProvider reCaptchaKey={CAPTCHA_SITE_KEY}>
          <ReCaptchaContent onVerify={onVerify} />
        </GoogleReCaptchaProvider>
      </DialogContent>
    </Dialog>
  );
};

