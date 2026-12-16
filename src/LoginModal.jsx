import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function LoginModal({ onLoginSuccess }) {
  // Default to Register Mode
  const [isRegisterMode, setIsRegisterMode] = useState(true);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  // Password Visibility State & Timers
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const passTimerRef = useRef(null);
  const confirmPassTimerRef = useRef(null);

  // Status Notification State
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Toggle Password Eye with 3-second Auto-Hide
  const togglePassword = () => {
    if (showPassword) {
      setShowPassword(false);
      if (passTimerRef.current) clearTimeout(passTimerRef.current);
    } else {
      setShowPassword(true);
      if (passTimerRef.current) clearTimeout(passTimerRef.current);
      passTimerRef.current = setTimeout(() => setShowPassword(false), 3000);
    }
  };

  const toggleConfirmPassword = () => {
    if (showConfirmPassword) {
      setShowConfirmPassword(false);
      if (confirmPassTimerRef.current)
        clearTimeout(confirmPassTimerRef.current);
    } else {
      setShowConfirmPassword(true);
      if (confirmPassTimerRef.current)
        clearTimeout(confirmPassTimerRef.current);
      confirmPassTimerRef.current = setTimeout(
        () => setShowConfirmPassword(false),
        3000,
      );
    }
  };

  useEffect(() => {
    return () => {
      if (passTimerRef.current) clearTimeout(passTimerRef.current);
      if (confirmPassTimerRef.current)
        clearTimeout(confirmPassTimerRef.current);
    };
  }, []);

  // Client-side Password Security Checker
  const validatePasswordRules = (pwd) => {
    if (pwd.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(pwd))
      return "Password must contain at least one uppercase letter (A-Z).";
    if (!/[0-9]/.test(pwd))
      return "Password must contain at least one number (0-9).";
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd))
      return "Password must contain at least one special character (!@#$%^&*).";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Registration validation checks
    if (isRegisterMode) {
      if (password !== passwordConfirmation) {
        setErrorMsg("Passwords do not match. Please verify both fields.");
        return;
      }
      const pwdError = validatePasswordRules(password);
      if (pwdError) {
        setErrorMsg(pwdError);
        return;
      }
    }

    setLoading(true);

    const endpoint = isRegisterMode ? "/api/register" : "/api/login";
    const payload = isRegisterMode
      ? {
          name: name.trim(),
          email: email.trim(),
          password: password,
          password_confirmation: passwordConfirmation,
        }
      : {
          email: email.trim(),
          password: password,
        };

    try {
      const response = await axios.post(endpoint, payload, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });

      if (response.data?.access_token) {
        localStorage.setItem("auth_token", response.data.access_token);
        axios.defaults.headers.common["Authorization"] =
          `Bearer ${response.data.access_token}`;
      }

      const userData = response.data?.user || {
        name: isRegisterMode ? name : "Aqil",
        role: "student",
        email: email,
      };

      if (isRegisterMode) {
        setSuccessMsg("Registration successful! Entering campus directory...");
        setTimeout(() => onLoginSuccess(userData), 1200);
      } else {
        onLoginSuccess(userData);
      }
    } catch (err) {
      console.error("Full Auth Error Details:", err.response);

      if (err.response?.data?.message) {
        // Displays exact message from Laravel (e.g., database error or validation failure)
        setErrorMsg(
          `Laravel Error (${err.response.status}): ${err.response.data.message}`,
        );
      } else if (err.response?.data?.errors) {
        const firstErrorKey = Object.keys(err.response.data.errors)[0];
        setErrorMsg(err.response.data.errors[firstErrorKey][0]);
      } else if (err.code === "ERR_NETWORK") {
        setErrorMsg(
          "Cannot connect to backend server. Make sure `php artisan serve` is running.",
        );
      } else {
        setErrorMsg(
          `Server Error (${err.response?.status || "Unknown"}). Check storage/logs/laravel.log`,
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    onLoginSuccess({
      id: 0,
      name: "Campus Visitor",
      role: "guest",
      email: "guest@uptm.edu.my",
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-slate-700">
        {/* LEFT BRANDING PANEL */}
        <div className="md:w-1/2 bg-gradient-to-br from-red-700 via-red-800 to-slate-900 p-8 text-white flex flex-col justify-between">
          <div>
            <span className="bg-white/20 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              UPTM CAMPUS NAV
            </span>
            <h2 className="text-3xl font-black mt-6 leading-tight">
              Interactive Floor Plan
            </h2>
            <p className="text-xs text-red-100 mt-3 leading-relaxed">
              Navigate rooms, locate labs, and discover facilities across all 6
              levels effortlessly.
            </p>
          </div>

          <div className="pt-8 border-t border-white/20">
            <p className="text-[11px] text-red-200 mb-2">
              Need quick access without registering?
            </p>
            <button
              onClick={handleGuestLogin}
              className="w-full bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition cursor-pointer"
            >
              Continue as Guest ➔
            </button>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="md:w-1/2 p-8 flex flex-col justify-center bg-white">
          <h3 className="text-xl font-bold text-slate-800">
            {isRegisterMode ? "Create Student Account" : "Welcome Back"}
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            {isRegisterMode
              ? "Register your student details to access the directory"
              : "Sign in with your registered account credentials"}
          </p>

          {/* Alert Messages */}
          {errorMsg && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-xl font-medium leading-snug">
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs p-3 rounded-xl font-medium leading-snug">
              ✅ {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name */}
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-red-600"
                  placeholder="e.g. Muhammad Aqil"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="kl**********@student.uptm.edu.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-xl text-xs bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-red-600"
                  placeholder="At least 8 chars, 1 uppercase, 1 symbol"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={togglePassword}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 text-sm focus:outline-none cursor-pointer"
                >
                  {showPassword ? "👁️" : "🙈"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Confirm Password
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-xl text-xs bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-red-600"
                    placeholder="Re-enter your password"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={toggleConfirmPassword}
                    className="absolute right-3 text-slate-400 hover:text-slate-600 text-sm focus:outline-none cursor-pointer"
                  >
                    {showConfirmPassword ? "👁️" : "🙈"}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading
                ? isRegisterMode
                  ? "Creating Account..."
                  : "Signing In..."
                : isRegisterMode
                  ? "Register Account"
                  : "Sign In"}
            </button>
          </form>

          {/* Toggle View Link */}
          <div className="text-center mt-5 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              {isRegisterMode ? (
                <>
                  Already registered?{" "}
                  <button
                    onClick={() => {
                      setIsRegisterMode(false);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="text-red-600 font-bold hover:underline cursor-pointer"
                  >
                    Sign In Here
                  </button>
                </>
              ) : (
                <>
                  Need to register first?{" "}
                  <button
                    onClick={() => {
                      setIsRegisterMode(true);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="text-red-600 font-bold hover:underline cursor-pointer"
                  >
                    Create Student Account
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
