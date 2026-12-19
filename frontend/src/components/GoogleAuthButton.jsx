import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

const GOOGLE_CLIENT_ID = (
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '143090887615-nbhj2ua2f9k2fr5q9nso363ksmqle0hd.apps.googleusercontent.com'
).trim();

export const GoogleAuthButton = ({ isActionLoading }) => {
  const { loginWithGoogle, setError } = useAuth();
  const googleBtnRef = useRef(null);
  const loginWithGoogleRef = useRef(loginWithGoogle);
  const setErrorRef = useRef(setError);

  useEffect(() => {
    loginWithGoogleRef.current = loginWithGoogle;
    setErrorRef.current = setError;
  }, [loginWithGoogle, setError]);

  useEffect(() => {
    const initGoogleSignIn = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;

      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (response.credential) {
              await loginWithGoogleRef.current(response.credential);
            } else {
              setErrorRef.current('Failed to receive Google authentication credential.');
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        const containerWidth = googleBtnRef.current.clientWidth || 360;
        const buttonWidth = Math.min(400, Math.max(240, Math.floor(containerWidth)));

        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: buttonWidth,
        });
      } catch (err) {
        console.error('Google Sign-In initialization failed:', err);
        setErrorRef.current('Google Sign-In failed to initialize. Please refresh and try again.');
      }
    };

    if (window.google?.accounts?.id) {
      initGoogleSignIn();
    } else {
      // If script is still loading asynchronously
      const interval = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(interval);
          clearTimeout(timeout);
          initGoogleSignIn();
        }
      }, 100);

      const timeout = setTimeout(() => {
        clearInterval(interval);
        if (!window.google?.accounts?.id) {
          setErrorRef.current('Google Sign-In script failed to load. Check network or ad blocker settings.');
        }
      }, 6000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, []);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', marginBottom: '16px' }}>
      <div
        ref={googleBtnRef}
        id="googleSignInDiv"
        style={{
          minHeight: '44px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          opacity: isActionLoading ? 0.6 : 1,
          pointerEvents: isActionLoading ? 'none' : 'auto',
        }}
      />
    </div>
  );
};
