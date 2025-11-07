

import React, { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Editable from '../components/Editable';
import { ADMIN_EMAIL } from '../constants';

const AuthPage = () => {
  // Common state
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, register, checkUserExists, notification, setNotification, clearNotification } = useAppContext();
  const navigate = useNavigate();

  // Registration-specific state
  const [mobileNumber, setMobileNumber] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [otp, setOtp] = useState('');

  const handleDetailsSubmit = (e: FormEvent) => {
    e.preventDefault();
    clearNotification();
    
    if (isLogin) {
      if (login(email, password)) {
        navigate('/'); // Redirect all users to home page after login
      }
    } else {
      // --- Registration Step 1: Validate details ---
      if (password !== confirmPassword) {
        setNotification("Passwords do not match.", "error");
        return;
      }
      if (checkUserExists(email, mobileNumber)) {
        // Notification is handled by the context function
        return;
      }
      // Simulate sending OTP and move to next step
      setNotification(`An OTP has been sent to ${mobileNumber}. (Hint: it's 123456)`, 'success');
      setStep('otp');
    }
  };

  const handleVerifyAndRegister = (e: FormEvent) => {
    e.preventDefault();
    clearNotification();
    // --- Registration Step 2: Verify OTP ---
    if (otp === '123456') { // The simulated OTP
      if (register(email, password, mobileNumber)) {
        if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          navigate('/'); // Redirect admin to home
        } else {
          navigate('/profile');
        }
      }
    } else {
      setNotification('Invalid OTP. Please try again.', 'error');
    }
  };
  
  const handleResendOtp = () => {
    setNotification(`A new OTP has been sent to ${mobileNumber}. (Hint: it's still 123456)`, 'success');
  };

  const renderDetailsForm = () => (
    <form onSubmit={handleDetailsSubmit} className="space-y-6">
      <div className="relative">
        <Editable as="label" contentKey="auth.form.emailLabel" className="sr-only" htmlFor="email"/>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>
        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full py-3 pl-12 pr-4 rounded-lg bg-slate-800/50 border-2 border-slate-600 focus:border-cyan-400 focus:ring-cyan-400 transition-all text-white placeholder:text-slate-400" placeholder="Email Address"/>
      </div>

      {!isLogin && (
          <div className="relative">
          <Editable as="label" contentKey="auth.form.mobileNumberLabel" className="sr-only" htmlFor="mobileNumber"/>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
          <input type="tel" id="mobileNumber" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} required className="w-full py-3 pl-12 pr-4 rounded-lg bg-slate-800/50 border-2 border-slate-600 focus:border-cyan-400 focus:ring-cyan-400 transition-all text-white placeholder:text-slate-400" placeholder="Mobile Number"/>
        </div>
      )}
      
      <div className="relative">
        <Editable as="label" contentKey="auth.form.passwordLabel" className="sr-only" htmlFor="password"/>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" /></svg>
        <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full py-3 pl-12 pr-4 rounded-lg bg-slate-800/50 border-2 border-slate-600 focus:border-cyan-400 focus:ring-cyan-400 transition-all text-white placeholder:text-slate-400" placeholder="Password" />
      </div>
      {!isLogin && (
        <div className="relative">
          <Editable as="label" contentKey="auth.form.confirmPasswordLabel" className="sr-only" htmlFor="confirmPassword"/>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
          <input type="password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full py-3 pl-12 pr-4 rounded-lg bg-slate-800/50 border-2 border-slate-600 focus:border-cyan-400 focus:ring-cyan-400 transition-all text-white placeholder:text-slate-400" placeholder="Confirm Password"/>
        </div>
      )}
      <button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-all text-lg shadow-lg hover:shadow-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 focus:ring-offset-slate-900">
        <Editable as="span" contentKey={isLogin ? "auth.login.button" : "auth.register.button"} />
      </button>
    </form>
  );

  const renderOtpForm = () => (
    <form onSubmit={handleVerifyAndRegister} className="space-y-6">
      <div className="relative">
        <Editable as="label" contentKey="auth.otp.otpLabel" className="sr-only" htmlFor="otp"/>
        <input type="text" id="otp" value={otp} onChange={(e) => setOtp(e.target.value)} required maxLength={6} className="w-full text-center tracking-[0.5em] font-bold text-2xl py-3 px-4 rounded-lg bg-slate-800/50 border-2 border-slate-600 focus:border-cyan-400 focus:ring-cyan-400 transition-all text-white" />
      </div>
      <button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-all text-lg shadow-lg hover:shadow-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 focus:ring-offset-slate-900">
        <Editable as="span" contentKey="auth.otp.button" />
      </button>
      <div className="text-center">
        <button type="button" onClick={() => { setStep('details'); clearNotification(); }} className="text-sm text-cyan-400 hover:underline font-semibold">
          <Editable as="span" contentKey="auth.otp.goBackLink" />
        </button>
      </div>
       <p className="text-center text-slate-400 mt-6 text-sm">
          <Editable as="span" contentKey={"auth.otp.resendPrompt"} />
          <button type="button" onClick={handleResendOtp} className="text-cyan-400 hover:underline font-semibold ml-2">
            <Editable as="span" contentKey={"auth.otp.resendLink"} />
          </button>
        </p>
    </form>
  );

  return (
    <div 
      className="container mx-auto px-4 py-8 sm:py-16 flex items-center justify-center min-h-[calc(100vh-150px)] bg-cover bg-center"
      style={{backgroundImage: "url('https://images.unsplash.com/photo-1550745165-9bc0b252726a?q=80&w=2070&auto=format&fit=crop')"}}
    >
      <div className="w-full max-w-md p-8 space-y-6 bg-slate-900/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 text-white">
        
        <div className="text-center">
            <Editable as="h2" contentKey={isLogin ? "auth.login.title" : (step === 'details' ? "auth.register.title" : "auth.otp.title")} className="text-4xl font-bold" />
            <p className="text-slate-300 mt-2">
                {isLogin 
                    ? <Editable contentKey="auth.login.subtitle" /> 
                    : (step === 'details' 
                        ? <Editable contentKey="auth.register.subtitle" />
                        : <>
                            <Editable contentKey="auth.otp.subtitle" />
                            <span className="font-semibold text-slate-100"> {mobileNumber}</span>
                          </>
                      )
                }
            </p>
        </div>

        {notification && <div className={`p-3 rounded-md text-center font-semibold ${notification.type === 'error' ? 'bg-red-500/30 text-red-200' : 'bg-green-500/30 text-green-200'}`}>{notification.message}</div>}

        {isLogin || step === 'details' ? renderDetailsForm() : renderOtpForm()}
        
        {(isLogin || step === 'details') && (
            <div className="space-y-4">
              {isLogin && (
                <div className="text-center">
                  <Link to="/forgot-password" className="text-sm text-cyan-400 hover:underline font-semibold">
                    <Editable as="span" contentKey="auth.login.forgotPasswordLink" />
                  </Link>
                </div>
              )}
              <div className="text-center text-slate-400">
                <Editable as="span" contentKey={isLogin ? "auth.login.togglePrompt" : "auth.register.togglePrompt"} />
                <button onClick={() => { setIsLogin(!isLogin); clearNotification(); setStep('details'); }} className="text-cyan-400 hover:underline font-semibold ml-2">
                  <Editable as="span" contentKey={isLogin ? "auth.login.toggleLink" : "auth.register.toggleLink"} />
                </button>
              </div>
            </div>
          )}

      </div>
    </div>
  );
};

export default AuthPage;