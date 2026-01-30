import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import './SsoCallback.css';

/**
 * SSO Callback Handler
 * Processes tokens from SAML SSO redirect and authenticates user
 */
const SsoCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('processing'); // processing, success, error

    useEffect(() => {
        const handleCallback = async () => {
            try {
                const token = searchParams.get('token');
                const refreshToken = searchParams.get('refreshToken');
                const error = searchParams.get('error');

                if (error) {
                    setStatus('error');
                    setTimeout(() => {
                        navigate('/login?error=' + error);
                    }, 2000);
                    return;
                }

                if (!token) {
                    setStatus('error');
                    setTimeout(() => {
                        navigate('/login?error=no_token');
                    }, 2000);
                    return;
                }

                // Store tokens
                localStorage.setItem('token', token);
                if (refreshToken) {
                    localStorage.setItem('refreshToken', refreshToken);
                }

                // Fetch user data
                const response = await fetch('http://localhost:5000/api/auth/me', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch user data');
                }

                const userData = await response.json();
                localStorage.setItem('savedEmail', userData.email);

                setStatus('success');

                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1500);

            } catch (error) {
                console.error('SSO callback error:', error);
                setStatus('error');
                setTimeout(() => {
                    navigate('/login?error=callback_failed');
                }, 2000);
            }
        };

        handleCallback();
    }, [searchParams, navigate]);

    return (
        <div className="sso-callback-container">
            <div className="sso-callback-card">
                {status === 'processing' && (
                    <>
                        <Loader2 className="spinner" size={48} />
                        <h2>Completing Sign-In</h2>
                        <p>Please wait while we authenticate your account...</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <CheckCircle className="success-icon" size={48} />
                        <h2>Authentication Successful!</h2>
                        <p>Redirecting to your dashboard...</p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <XCircle className="error-icon" size={48} />
                        <h2>Authentication Failed</h2>
                        <p>Redirecting to login page...</p>
                    </>
                )}
            </div>
        </div>
    );
};

export default SsoCallback;
