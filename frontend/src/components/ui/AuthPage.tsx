import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import toast, { Toaster } from "react-hot-toast"
import { useNavigate } from "react-router-dom"

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "signup";
  prefilledEmail?: string;
}

const API = "https://localhost:7117/api"

export default function AuthModal({
  isOpen,
  onClose,
  initialMode = "login",
  prefilledEmail = "",
}: AuthModalProps) {

  const [mode, setMode] = useState<"login" | "signup">(initialMode)
  const [registeredEmail, setRegisteredEmail] = useState(prefilledEmail)

  const [loginEmail, setLoginEmail] = useState(prefilledEmail)
  const [loginPassword, setLoginPassword] = useState("")

  const [signupUsername, setSignupUsername] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPassword, setSignupPassword] = useState("")

  const navigate = useNavigate()

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  useEffect(() => {
    setRegisteredEmail(prefilledEmail)
  }, [prefilledEmail])

  useEffect(() => {
    if (mode === "login") {
      setLoginEmail(registeredEmail || "")
      setLoginPassword("")
    }

    if (mode === "signup") {
      setSignupUsername("")
      setSignupEmail("")
      setSignupPassword("")
    }
  }, [mode, registeredEmail])

  if (!isOpen) return null

  async function handleLoginSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const data = {
      email: loginEmail,
      password: loginPassword,
    }

    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (res.ok) {
        toast.success("Welcome back!")
        localStorage.setItem("authToken", result.token)
        localStorage.setItem("roles", JSON.stringify(result.roles))
        localStorage.setItem("fullName", result.fullName)
        localStorage.setItem("email", result.email)

        setTimeout(() => {
          navigate("/Home")
          onClose()
        }, 1000)
      } else {
        toast.error("Invalid email or password")
      }
    } catch (err) {
      console.error(err)
      toast.error("Connection error. Please try again.")
    }
  }

  async function handleSignupSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const data = {
      fullName: signupUsername,
      email: signupEmail,
      password: signupPassword,
    }

    try {
      const res = await fetch(`${API}/Auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (res.ok) {
        toast.success("Account created successfully!")
        setRegisteredEmail(signupEmail)

        setTimeout(() => {
          setMode("login")
          toast.success("Please login with your new account")
        }, 1200)
      } else {
        if (Array.isArray(result)) {
          toast.error(result[0]?.description || "Registration failed")
        } else {
          toast.error("Registration failed")
        }
      }
    } catch (err) {
      console.error(err)
      toast.error("Connection error. Please try again.")
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#1e3a8a",
            color: "#fff",
            borderRadius: "8px",
            padding: "16px",
            fontWeight: "500",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />

      <div 
        className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-2 right-2 z-10 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all duration-200"
        >
          <X size={20} />
        </button>

        <div className="hidden lg:block lg:w-1/2 relative bg-gradient-to-br from-blue-900 to-blue-700">
          <img
            src="/auth.png"
            alt="Authentication"
            className="absolute inset-0 w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent"></div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setMode("login")}
              className={cn(
                "flex-1 py-4 px-6 text-sm font-semibold transition-all duration-200",
                mode === "login"
                  ? "text-blue-900 border-b-2 border-blue-900 bg-blue-50"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              )}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode("signup")}
              className={cn(
                "flex-1 py-4 px-6 text-sm font-semibold transition-all duration-200",
                mode === "signup"
                  ? "text-blue-900 border-b-2 border-blue-900 bg-blue-50"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              )}
            >
              Sign Up
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 lg:p-8">
            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome Back</h2>
                  <p className="text-gray-600 text-sm">Sign in to continue to Tellix</p>
                </div>

                <FieldGroup>
                  <Field>
                    <FieldLabel className="text-gray-700 text-sm font-medium">Email</FieldLabel>
                    <Input
                      id="login-email"
                      name="email"
                      type="email"
                      required
                      className="mt-1"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between mb-1">
                      <FieldLabel className="text-gray-700 text-sm font-medium">Password</FieldLabel>
                      <a
                        href="#"
                        className="text-xs text-blue-900 hover:text-blue-700 transition-colors"
                      >
                        Forgot password?
                      </a>
                    </div>
                    <Input
                      id="login-password"
                      name="password"
                      type="password"
                      required
                      placeholder="••••••••"
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                    />
                  </Field>

                  <Button
                    type="submit"
                    className="w-full bg-blue-900 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    Sign In
                  </Button>

                  <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-2 bg-white text-gray-500">Or continue with</span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    type="button"
                    className="w-full border-gray-300 hover:bg-gray-50 py-2.5 rounded-lg transition-all duration-200"
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path
                        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                        fill="currentColor"
                      />
                    </svg>
                    GitHub
                  </Button>

                  <FieldDescription className="text-center text-gray-600 text-sm mt-3">
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className="text-blue-900 hover:text-blue-700 font-medium underline underline-offset-2 transition-colors"
                    >
                      Sign up
                    </button>
                  </FieldDescription>
                </FieldGroup>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-5" autoComplete="off">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">Create Account</h2>
                  <p className="text-gray-600 text-sm">Start your journey with Tellix</p>
                </div>

                <FieldGroup>
                  <Field>
                    <FieldLabel className="text-gray-700 text-sm font-medium">Full Name</FieldLabel>
                    <Input
                      id="signup-username"
                      name="username"
                      type="text"
                      required
                      autoComplete="off"
                      placeholder="John Doe"
                      value={signupUsername}
                      onChange={(e) => setSignupUsername(e.target.value)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel className="text-gray-700 text-sm font-medium">Email</FieldLabel>
                    <Input
                      id="signup-email"
                      name="signup_email"
                      type="email"
                      required
                      autoComplete="off"
                      placeholder="you@example.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel className="text-gray-700 text-sm font-medium">Password</FieldLabel>
                    <Input
                      id="signup-password"
                      name="signup_password"
                      type="password"
                      required
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                    />
                    <FieldDescription className="text-gray-500 text-xs mt-1">
                      Must be at least 8 characters long
                    </FieldDescription>
                  </Field>

                  <Button
                    type="submit"
                    className="w-full bg-blue-900 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    Create Account
                  </Button>

                  <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-2 bg-white text-gray-500">Or continue with</span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    type="button"
                    className="w-full border-gray-300 hover:bg-gray-50 py-2.5 rounded-lg transition-all duration-200"
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path
                        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                        fill="currentColor"
                      />
                    </svg>
                    GitHub
                  </Button>

                  <FieldDescription className="text-center text-gray-600 text-sm mt-3">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className="text-blue-900 hover:text-blue-700 font-medium underline underline-offset-2 transition-colors"
                    >
                      Sign in
                    </button>
                  </FieldDescription>

                  <p className="text-center text-xs text-gray-500 mt-3">
                    By signing up, you agree to our{" "}
                    <a href="#" className="text-blue-900 hover:text-blue-700">
                      Terms
                    </a>
                    {" "}and{" "}
                    <a href="#" className="text-blue-900 hover:text-blue-700">
                      Privacy Policy
                    </a>
                  </p>
                </FieldGroup>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
