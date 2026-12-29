import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';

import useAuthStore from '../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const sendOtp = useAuthStore((state) => state.sendOtp);
  const verifyOtp = useAuthStore((state) => state.verifyOtp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [step, setStep] = useState('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [developmentOtp, setDevelopmentOtp] = useState('');

  useEffect(() => {
    if (countdown <= 0) return undefined;

    const timer = setInterval(() => {
      setCountdown((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const closeModal = () => {
    navigate('/', { replace: true });
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();
    clearError();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      const response = await sendOtp(mobile);

      setDevelopmentOtp(response?.data?.developmentOtp || '');
      setStep('otp');
      setCountdown(30);
      toast.success('OTP sent successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send OTP.');
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    clearError();

    if (!/^\d{6}$/.test(otp)) {
      toast.error('Please enter a valid 6-digit OTP.');
      return;
    }

    try {
      await verifyOtp(mobile, otp);
      toast.success('Login successful!');

      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed.');
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0 || isLoading) return;

    clearError();
    setOtp('');

    try {
      const response = await sendOtp(mobile);

      setDevelopmentOtp(response?.data?.developmentOtp || '');
      setCountdown(30);
      toast.success('A new OTP has been sent.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to resend OTP.');
    }
  };

  const handleBack = () => {
    setStep('mobile');
    setOtp('');
    setDevelopmentOtp('');
    clearError();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && closeModal()}>
      <DialogContent
        className="w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-border bg-background p-0 shadow-2xl sm:max-w-md"
      >
        {/* Modal header */}
        <div className="relative overflow-hidden bg-primary px-6 py-7 text-primary-foreground">
          <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/10" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <ShoppingBag className="h-6 w-6" />
            </div>

            <div>
              <p className="text-lg font-bold tracking-tight">Barter</p>
              <p className="text-xs text-primary-foreground/75">
                Exchange more. Discover more.
              </p>
            </div>
          </div>

          <div className="relative mt-7">
            <p className="text-2xl font-bold tracking-tight">
              {step === 'mobile' ? 'Welcome back!' : 'Verify your number'}
            </p>
            <p className="mt-1 text-sm text-primary-foreground/80">
              {step === 'mobile'
                ? 'Sign in to explore your marketplace.'
                : `We sent a verification code to +91 ${mobile}`}
            </p>
          </div>
        </div>

        {/* Modal body */}
        <div className="px-6 py-6">
          {step === 'mobile' ? (
            <>
              <DialogHeader className="mb-5">
                <DialogTitle className="text-xl font-semibold">
                  Login with mobile number
                </DialogTitle>
                <DialogDescription className="text-sm">
                  Enter your mobile number to receive a one-time password.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <label
                    htmlFor="mobile"
                    className="mb-2 block text-sm font-medium"
                  >
                    Mobile number
                  </label>

                  <div className="flex overflow-hidden rounded-lg border border-input focus-within:ring-2 focus-within:ring-ring">
                    <span className="flex items-center border-r border-input bg-muted px-3 text-sm font-medium text-muted-foreground">
                      +91
                    </span>

                    <input
                      id="mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      placeholder="Enter 10-digit mobile number"
                      value={mobile}
                      onChange={(event) => {
                        setMobile(
                          event.target.value.replace(/\D/g, '').slice(0, 10),
                        );
                        clearError();
                      }}
                      className="h-12 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
                      autoFocus
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || mobile.length !== 10}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <DialogHeader className="mb-5">
                <DialogTitle className="text-xl font-semibold">
                  Enter verification code
                </DialogTitle>
                <DialogDescription className="text-sm">
                  Enter the 6-digit code sent to your mobile number.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <label
                    htmlFor="otp"
                    className="mb-2 block text-sm font-medium"
                  >
                    One-time password
                  </label>

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(event) => {
                      setOtp(
                        event.target.value.replace(/\D/g, '').slice(0, 6),
                      );
                      clearError();
                    }}
                    className="h-12 w-full rounded-lg border border-input bg-transparent px-4 text-center text-xl font-semibold tracking-[0.5em] outline-none placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus:ring-2 focus:ring-ring"
                    autoFocus
                  />
                </div>

                {developmentOtp && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
                    <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                      Development OTP: {developmentOtp}
                    </p>
                  </div>
                )}

                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || otp.length !== 6}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Verify and Login
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex items-center gap-1 text-muted-foreground transition hover:text-foreground"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Change number
                  </button>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={countdown > 0 || isLoading}
                    className="font-medium text-primary transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {countdown > 0
                      ? `Resend in ${countdown}s`
                      : 'Resend OTP'}
                  </button>
                </div>
              </form>
            </>
          )}

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4" />
            Your information is protected and secure.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}