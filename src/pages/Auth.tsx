import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth-context';
import { useEffect } from 'react';

const Auth = () => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) navigate('/portal', { replace: true });
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast({ title: 'Sign in failed', description: error.message, variant: 'destructive' });
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      toast({ title: 'Sign up failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Check your email', description: 'We sent you a confirmation link to verify your account.' });
      setMode('login');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Email sent', description: 'Check your inbox for a password reset link.' });
      setMode('login');
    }
  };

  const handleGoogleLogin = async () => {
    const { error } = await lovable.auth.signInWithOAuth('google', {
      redirect_uri: window.location.origin,
    });
    if (error) {
      toast({ title: 'Google sign-in failed', description: error instanceof Error ? error.message : String(error), variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-950 p-12 xl:p-16 flex-col justify-between">
        {/* Decorative data-viz background */}
        <div className="absolute inset-0">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/15 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-15%] right-[-10%] w-[55%] h-[55%] bg-primary/10 blur-[110px] rounded-full" />
          <div
            className="absolute inset-0 opacity-40"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '40px 40px' }}
          />
        </div>

        {/* Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <div className="w-3.5 h-3.5 border-2 border-primary-foreground rounded-sm rotate-45" />
          </div>
          <span className="text-2xl font-mono font-extrabold tracking-tight text-white uppercase">CARROTT</span>
        </motion.div>

        {/* Hero message */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative z-10"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-primary/10 border border-primary/25 text-primary text-[10px] font-mono font-semibold tracking-[0.2em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" /> Critical Infrastructure Intelligence
          </span>
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-[1.1] mb-5">
            The intelligence layer for <span className="text-primary">data centers.</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-md">
            Assess readiness, benchmark cost, rank opportunities and route trusted trade — connecting owners with the builders, specialists and operators who deliver.
          </p>

          {/* Animated capability bars */}
          <div className="mt-10 flex items-end gap-1.5 h-16">
            {[40, 62, 88, 100, 72, 48, 24].map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.06, ease: 'easeOut' }}
                className={`w-2.5 rounded-t-sm bg-primary ${i % 2 === 0 ? 'opacity-60 animate-pulse' : 'opacity-90'}`}
              />
            ))}
            <span className="ml-3 self-center text-[10px] font-mono text-primary/70 tracking-widest uppercase">
              Live capability index
            </span>
          </div>
        </motion.div>

        {/* Standards pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="relative z-10 flex flex-wrap items-center gap-3"
        >
          {['TIA-942', 'Uptime Tier', 'ISO 27001'].map(std => (
            <div key={std} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span className="text-[10px] font-mono font-bold text-slate-300 tracking-widest uppercase">{std}</span>
            </div>
          ))}
          <button
            onClick={() => navigate('/about')}
            className="ml-1 text-[11px] font-mono text-slate-400 hover:text-primary transition-colors"
          >
            Learn more →
          </button>
        </motion.div>
      </div>

      {/* Right auth form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-between mb-4">
            <div>
              <h1 className="font-mono text-lg font-bold text-foreground">CARROTT</h1>
              <p className="text-[10px] font-mono text-muted-foreground">Critical Infrastructure Intelligence</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/about')}
              className="font-mono text-[11px] text-muted-foreground hover:text-primary"
            >
              About
            </Button>
          </div>

          <div>
            <h2 className="font-mono text-xl font-bold text-foreground">
              {mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create account' : 'Reset password'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {mode === 'login'
                ? 'Sign in to your workspace'
                : mode === 'signup'
                ? 'Start planning, ranking and connecting'
                : 'Enter your email to receive a reset link'}
            </p>
          </div>

          {mode !== 'forgot' && (
            <Button
              variant="outline"
              onClick={handleGoogleLogin}
              className="w-full gap-2 font-mono text-xs h-11"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </Button>
          )}

          {mode !== 'forgot' && (
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground font-mono">or</span>
              </div>
            </div>
          )}

          <form onSubmit={mode === 'login' ? handleLogin : mode === 'signup' ? handleSignup : handleForgot} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <User className="w-3 h-3" /> Full Name
                </Label>
                <Input
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="John Mitchell"
                  required
                  className="font-mono text-sm bg-card h-11"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                <Mail className="w-3 h-3" /> Email Address
              </Label>
              <Input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="font-mono text-sm bg-card h-11"
              />
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <Lock className="w-3 h-3" /> Password
                </Label>
                <Input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="font-mono text-sm bg-card h-11"
                />
              </div>
            )}

            {mode === 'login' && (
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs text-primary hover:underline font-mono"
              >
                Forgot your password?
              </button>
            )}

            <Button type="submit" disabled={loading} className="w-full gap-2 font-mono text-xs h-11">
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground font-mono">
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <button onClick={() => setMode('signup')} className="text-primary hover:underline">Sign up</button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => setMode('login')} className="text-primary hover:underline">Sign in</button>
              </>
            )}
          </p>

        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
