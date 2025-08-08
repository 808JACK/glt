import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Code, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { API_BASE_URL, API_ENDPOINTS, VALIDATION_RULES } from '@/lib/constants';

const VerifyOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp, pendingSignup } = useAuth();
  const { toast } = useToast();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  // Get email from URL params or pending signup
  const email = new URLSearchParams(location.search).get('email') || pendingSignup?.email;

  useEffect(() => {
    // Redirect if no pending signup or email
    if (!email || !pendingSignup) {
      toast({
        title: "No pending signup",
        description: "Please complete the signup process first.",
        variant: "destructive"
      });
      navigate('/signup');
    }
  }, [email, pendingSignup, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otp.length !== VALIDATION_RULES.OTP_LENGTH) {
      toast({
        title: "Invalid OTP",
        description: `Please enter the complete ${VALIDATION_RULES.OTP_LENGTH}-digit OTP.`,
        variant: "destructive"
      });
      return;
    }

    if (!email || !pendingSignup) {
      toast({
        title: "Error",
        description: "Missing signup information. Please try again.",
        variant: "destructive"
      });
      navigate('/signup');
      return;
    }

    setLoading(true);

    try {
      const success = await verifyOtp(email, otp, pendingSignup);
      
      if (success) {
        toast({
          title: "Account verified!",
          description: "Your account has been created successfully. Please login to continue."
        });
        navigate('/login');
      } else {
        toast({
          title: "Verification failed",
          description: "Invalid OTP. Please check your email and try again.",
          variant: "destructive"
        });
        setOtp('');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!pendingSignup) return;

    setResendLoading(true);
    try {
      // Call signup again to resend OTP
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.SIGNUP}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pendingSignup),
      });

      if (response.ok) {
        toast({
          title: "OTP Resent",
          description: "A new OTP has been sent to your email."
        });
      } else {
        toast({
          title: "Resend failed",
          description: "Could not resend OTP. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Network error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setResendLoading(false);
    }
  };

  if (!email || !pendingSignup) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse-glow"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-gradient-primary rounded-xl animate-pulse-glow">
              <Mail className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Verify Your Email
          </h1>
          <p className="text-muted-foreground mt-2">
            We've sent a 6-digit code to {email}
          </p>
        </div>

        {/* OTP Verification Card */}
        <Card className="bg-gradient-card border-border/50 shadow-card animate-slide-up">
          <CardHeader className="text-center">
            <CardTitle>Enter Verification Code</CardTitle>
            <CardDescription>
              Please enter the {VALIDATION_RULES.OTP_LENGTH}-digit code sent to your email
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center">
                <InputOTP
                  maxLength={VALIDATION_RULES.OTP_LENGTH}
                  value={otp}
                  onChange={(value) => setOtp(value)}
                  disabled={loading}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
                disabled={loading || otp.length !== VALIDATION_RULES.OTP_LENGTH}
              >
                {loading ? 'Verifying...' : 'Verify Code'}
              </Button>
            </form>

            <div className="mt-6 text-center space-y-4">
              <p className="text-muted-foreground text-sm">
                Didn't receive the code?
              </p>
              <Button 
                variant="outline" 
                onClick={handleResendOtp}
                disabled={resendLoading}
                className="w-full"
              >
                {resendLoading ? 'Resending...' : 'Resend Code'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Back to Signup */}
        <div className="text-center mt-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/signup')}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Signup
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;