import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    LockKeyhole,
    Mail,
    Eye,
    EyeOff,
    CheckCircle2,
    ShieldCheck
} from "lucide-react";

import API, { errorMessage } from "../api";

import { Alert } from "../components/UI";

export default function ForgotPassword() {

    const navigate = useNavigate();

    const [step, setStep] = useState(1);

    const [email, setEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =====================================
    // STEP 1 - VERIFY REGISTERED EMAIL
    // =====================================

    const verifyEmail = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail) {
            setError("Please enter your registered email.");
            return;
        }

        setLoading(true);

        try {

            const response = await API.post(
                "/auth/forgot-password",
                {
                    email: normalizedEmail
                }
            );

            setEmail(normalizedEmail);

            setSuccess(
                response.data?.message ||
                "Email verified successfully."
            );

            setStep(2);

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setLoading(false);
        }
    };

    // =====================================
    // STEP 2 - RESET PASSWORD
    // =====================================

    const resetPassword = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        setLoading(true);

        try {

            const response = await API.post(
                "/auth/reset-password",
                {
                    email: email.trim().toLowerCase(),
                    newPassword,
                    confirmPassword
                }
            );

            setSuccess(
                response.data?.message ||
                "Password reset successfully."
            );

            setNewPassword("");
            setConfirmPassword("");

            // Return to login after successful reset.
            setTimeout(() => {
                navigate("/login", {
                    replace: true,
                    state: {
                        message: "Password reset successfully. Please sign in."
                    }
                });
            }, 1200);

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setLoading(false);
        }
    };

    // =====================================
    // CHANGE EMAIL
    // =====================================

    const changeEmail = () => {

        setStep(1);
        setNewPassword("");
        setConfirmPassword("");
        setError("");
        setSuccess("");
    };

    return (

        <div className="auth-page">

            {/* LEFT SIDE */}

            <div className="auth-art">

                <Link to="/" className="brand home-brand">

                    <span className="brand-mark">V</span>

                    <span>
                        VELORA
                        <small>DRIVE YOUR WAY</small>
                    </span>

                </Link>

                <div className="auth-art-copy">

                    <div className="eyebrow">
                        ACCOUNT SUPPORT
                    </div>

                    <h1>
                        Let's get you
                        <br />
                        back on the
                        <br />
                        <em>road.</em>
                    </h1>

                    <p>
                        Secure your account and continue your journey with Velora.
                    </p>

                </div>

                <div className="auth-art-foot">
                    CRAFTED FOR THE WAY YOU MOVE.
                </div>

            </div>

            {/* RIGHT SIDE */}

            <div className="auth-form-wrap">

                <Link to="/login" className="back-link">
                    <ArrowLeft size={16} />
                    Back to sign in
                </Link>

                <div className="auth-form">

                    <div className="auth-icon">
                        {step === 1
                            ? <Mail />
                            : <LockKeyhole />
                        }
                    </div>

                    <div className="eyebrow">
                        PASSWORD RECOVERY
                    </div>

                    <h2>
                        {step === 1
                            ? "Forgot password?"
                            : "Create new password."
                        }
                    </h2>

                    <p className="muted">
                        {step === 1
                            ? "Enter your registered email address to verify your account."
                            : "Your email has been verified. Enter your new password below."
                        }
                    </p>

                    {/* STEP INDICATOR */}

                    <div className="forgot-stepper">

                        <div className="forgot-step">

                            <span className="step-completed">
                                {step === 1 ? "1" : <CheckCircle2 size={17} />}
                            </span>

                            <small>Email</small>

                        </div>

                        <div className={`forgot-step-line ${
                            step === 2 ? "line-completed" : ""
                        }`} />

                        <div className="forgot-step">

                            <span className={
                                step === 2
                                    ? "step-active"
                                    : "step-inactive"
                            }>
                                2
                            </span>

                            <small>Reset</small>

                        </div>

                    </div>

                    <Alert>{error}</Alert>
                    <Alert type="success">{success}</Alert>

                    {/* STEP 1 */}

                    {step === 1 && (

                        <form onSubmit={verifyEmail}>

                            <label>
                                Registered email address

                                <div className="password-wrap">

                                    <input
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        autoComplete="email"
                                        required
                                    />

                                    <Mail size={17} />
                                </div>

                            </label>

                            <button
                                type="submit"
                                className="btn btn-gold btn-full"
                                disabled={loading}
                            >

                                {loading
                                    ? "Verifying email..."
                                    : "Verify email"
                                }

                                {!loading && <ArrowRight size={17} />}

                            </button>

                        </form>
                    )}

                    {/* STEP 2 */}

                    {step === 2 && (

                        <form onSubmit={resetPassword}>

                            <div className="verified-account">

                                <CheckCircle2 size={20} />

                                <div>
                                    <strong>Email verified</strong>
                                    <small>{email}</small>
                                </div>

                            </div>

                            <label>
                                New password

                                <div className="password-wrap">

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        value={newPassword}
                                        onChange={e => setNewPassword(e.target.value)}
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(v => !v)}
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword
                                            ? <EyeOff size={17} />
                                            : <Eye size={17} />
                                        }
                                    </button>

                                </div>

                                <small className="auth-input-help">
                                    Minimum 8 characters.
                                </small>

                            </label>

                            <label>
                                Confirm new password

                                <div className="password-wrap">

                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm new password"
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(v => !v)}
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showConfirmPassword
                                            ? <EyeOff size={17} />
                                            : <Eye size={17} />
                                        }
                                    </button>

                                </div>

                            </label>

                            <button
                                type="submit"
                                className="btn btn-gold btn-full"
                                disabled={loading}
                            >

                                {loading
                                    ? "Resetting password..."
                                    : "Reset password"
                                }

                                {!loading && <ArrowRight size={17} />}

                            </button>

                            <button
                                type="button"
                                className="auth-secondary-link"
                                onClick={changeEmail}
                                disabled={loading}
                            >
                                Change email address
                            </button>

                        </form>
                    )}

                    <div className="auth-switch">
                        Remember your password?{" "}
                        <Link to="/login">Sign in</Link>
                    </div>

                    <div className="auth-security-note">
                        <ShieldCheck size={16} />
                        Your new password is securely encrypted.
                    </div>

                </div>

                <div className="auth-legal">
                    VELORA · DRIVE YOUR WAY
                </div>

            </div>

        </div>
    );
}