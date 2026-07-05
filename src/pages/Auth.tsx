import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Shield, Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth-context';
import { useEffect } from 'react';
import { Logo } from '@/components/Logo';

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

  const titles = {
    login: 'Sign in',
    signup: 'Create account',
    forgot: 'Reset password',
  } as const;
  const subtitles = {
    login: 'Enter your credentials to access the platform.',
    signup: 'Start planning, benchmarking and connecting.',
    forgot: 'Enter your email to receive a reset link.',
  } as const;

  return (
    <>
    <Helmet>
      <title>Sign In — CAROT | The Data Center Delivery Platform</title>
      <meta name="description" content="Sign in to CAROT — plan and pressure-test sites, benchmark costs, hire vetted builders and specialists, source and ship equipment, and train your team. Every step of a data center project in one platform." />
      <link rel="canonical" href="https://ahware.io/auth" />
      <meta property="og:title" content="Sign In — CAROT | The Data Center Delivery Platform" />
      <meta property="og:description" content="Plan sites, benchmark costs, hire vetted builders, source and ship equipment, and train your team — every step of a data center project in one platform." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://ahware.io/auth" />
    </Helmet>
    <div className="flex min-h-screen w-full bg-slate-950 text-slate-100 selection:bg-primary/30">
      {/* Left Panel: Branding & Intel */}
      <div className="relative hidden w-1/2 flex-col justify-between border-r border-slate-800 bg-slate-950 p-12 xl:p-16 lg:flex">
        {/* Background texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(hsl(var(--primary)) 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/50 to-slate-950" />

        {/* Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
            <div className="w-3.5 h-3.5 border-2 border-primary-foreground rounded-sm rotate-45" />
          </div>
          <span className="text-xl font-mono font-extrabold tracking-tight text-white uppercase">CAROT</span>
        </motion.div>

        {/* Hero message */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative z-10 max-w-md"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-primary uppercase">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            The Data Center Delivery Platform
          </div>
          <h1 className="text-4xl xl:text-5xl font-semibold leading-[1.1] tracking-tight text-white">
            Everything it takes to build a data center
            <br />
            <span className="text-slate-500">— in one platform.</span>
          </h1>
          <p className="mt-6 text-lg text-slate-400 leading-relaxed">
            Plan and pressure-test your site, benchmark costs against real projects, and hire vetted builders and specialists. Source equipment, ship it across borders, and upskill your team — every step of a data center project, connected and trusted.
          </p>
        </motion.div>

        {/* Metrics + standards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="relative z-10 space-y-6"
        >
          <div className="grid grid-cols-3 gap-6 border-t border-slate-800 pt-8">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase">Standard</p>
              <p className="text-xl font-medium text-slate-200">TIA-942</p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase">Framework</p>
              <p className="text-xl font-medium text-slate-200">Uptime Tier</p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase">Security</p>
              <p className="text-xl font-medium text-slate-200">ISO 27001</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/about')}
            className="font-mono text-[11px] text-slate-400 hover:text-primary transition-colors"
          >
            Learn more →
          </button>
        </motion.div>
      </div>

      {/* Right Panel: Auth Form */}
      <div className="flex w-full flex-col items-center justify-center bg-slate-900/50 p-6 lg:w-1/2">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-[420px]"
        >
          {/* Mobile logo */}
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-md bg-primary" />
              <span className="font-mono text-lg font-bold tracking-tight text-white uppercase">CAROT</span>
            </div>
            <button onClick={() => navigate('/about')} className="font-mono text-[11px] text-slate-400 hover:text-primary transition-colors">
              About
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8 shadow-2xl shadow-black/50">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-white">{titles[mode]}</h2>
              <p className="mt-2 text-sm text-slate-400">{subtitles[mode]}</p>
            </div>

            <form onSubmit={mode === 'login' ? handleLogin : mode === 'signup' ? handleSignup : handleForgot} className="space-y-5">
              {mode === 'signup' && (
                <div className="space-y-2">
                  <label className="font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase flex items-center gap-2">
                    <User className="w-3 h-3" /> Full Name
                  </label>
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="John Mitchell"
                    required
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none ring-primary/20 transition-all focus:border-primary focus:ring-4"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase flex items-center gap-2">
                  <Mail className="w-3 h-3" /> Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none ring-primary/20 transition-all focus:border-primary focus:ring-4"
                />
              </div>

              {mode !== 'forgot' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase flex items-center gap-2">
                      <Lock className="w-3 h-3" /> Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="text-[11px] font-medium text-slate-500 hover:text-primary transition-colors"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none ring-primary/20 transition-all focus:border-primary focus:ring-4"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {mode !== 'forgot' && (
              <>
                <div className="mt-8 flex items-center gap-4">
                  <div className="h-px flex-1 bg-slate-800" />
                  <span className="font-mono text-[10px] font-bold tracking-widest text-slate-600 uppercase">or</span>
                  <div className="h-px flex-1 bg-slate-800" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-slate-800 bg-slate-950 py-3 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-900"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </button>
              </>
            )}
          </div>

          <p className="mt-8 text-center text-xs text-slate-500 font-mono">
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
    </>
  );
};

export default Auth;
