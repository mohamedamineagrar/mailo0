"use client"

import React from "react"

import { signIn } from "next-auth/react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Mail,
  Shield,
  Chrome,
  Zap,
  BarChart3,
  Lock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Brain,
  TrendingUp,
  Users,
} from "lucide-react"

const features = [
  {
    icon: Brain,
    title: "AI-Powered Detection",
    description: "Advanced machine learning algorithms classify emails with 95%+ accuracy",
    color: "text-purple-600",
    bgColor: "bg-purple-100",
  },

  {
    icon: Zap,
    title: "Real-time Processing",
    description: "Instant email classification with sub-second response times",
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
  },
]

const stats = [
  { label: "Emails Processed", value: "2.5M+", icon: Mail },
  { label: "Accuracy Rate", value: "95.8%", icon: TrendingUp },
  { label: "Active Users", value: "10K+", icon: Users },
  { label: "Spam Blocked", value: "500K+", icon: Shield },
]


export default function Login() {
  const [isLoading, setIsLoading] = useState(false)
  const [currentFeature, setCurrentFeature] = useState(0)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  // Rotate features every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  // Rotate testimonials every 5 seconds
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  //   }, 5000)
  //   return () => clearInterval(interval)
  // }, [])

  // Track mouse position for interactive effects
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  const handleSignIn = async () => {
    setIsLoading(true)
    try {
      await signIn("google")
    } catch (error) {
      console.error("Sign in error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div  className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden"
  // style={{
  //   backgroundImage: "url('/images/Groupe-OCP.jpg')",
  //   backgroundSize: "cover",
  //   backgroundPosition: "center",
  //   backgroundBlendMode: "overlay",
  // }}
  >
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen">
          {/* Left side - Marketing content */}
          <div className="space-y-8">
            {/* Header */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg">
                  <Mail className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Email Classifier
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                Intelligent Email
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {" "}
                  Classification
                </span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Harness the power of AI to automatically classify your emails
              </p>
            </div>

            {/* Stats */}
            {/* <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <Card
                  key={index}
                  className="bg-white/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <CardContent className="p-4 text-center">
                    {React.createElement(stat.icon, { className: `h-6 w-6 text-blue-600 mx-auto mb-2` })}
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs text-gray-600">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div> */}

            {/* Rotating features */}
            <div className="relative">
              <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg ${features[currentFeature].bgColor} transition-all duration-500`}>
                      {React.createElement(features[currentFeature].icon, {
                        className: `h-6 w-6 ${features[currentFeature].color}`,
                      })}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{features[currentFeature].title}</h3>
                      <p className="text-gray-600">{features[currentFeature].description}</p>
                    </div>
                  </div>

                  {/* Feature indicators */}
                  <div className="flex space-x-2 mt-4">
                    {features.map((_, index) => (
                      <div
                        key={index}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          index === currentFeature ? "w-8 bg-blue-600" : "w-2 bg-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

    
          </div>

          {/* Right side - Login form */}
          <div className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-md bg-white/80 backdrop-blur-sm shadow-2xl border-0 relative overflow-hidden">
              {/* Interactive glow effect */}
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59, 130, 246, 0.3) 0%, transparent 50%)`,
                }}
              />

              <CardHeader className="text-center space-y-4 relative z-10">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center relative">
                  <Shield className="h-8 w-8 text-white" />
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full animate-ping opacity-20"></div>
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">Welcome</CardTitle>
                  <CardDescription className="text-gray-600 mt-2">
                    Sign in to access your intelligent email classification dashboard
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-6 relative z-10">
                {/* Security badges */}
                <div className="flex flex-wrap gap-2 justify-center">
                  <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                    <Lock className="h-3 w-3 mr-1" />
                    Secure
                  </Badge>
                  {/* <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </Badge> */}
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200">
                    <Sparkles className="h-3 w-3 mr-1" />
                    AI-Powered
                  </Badge>
                </div>

                {/* Features list */}
                <div className="space-y-3">
                  {[
                    { icon: Mail, text: "Access your Gmail emails securely" },
                    { icon: Brain, text: "AI-powered detection" },
                    // { icon: BarChart3, text: "Interactive Power BI analytics" },
                    // { icon: Shield, text: "Enterprise-grade security" },
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3 text-sm text-gray-600">
                      {React.createElement(feature.icon, { className: "h-4 w-4 text-blue-600" })}
                      <span>{feature.text}</span>
                    </div>
                  ))}
                </div>

                {/* Sign in button */}
                <Button
                  onClick={handleSignIn}
                  disabled={isLoading}
                  size="lg"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative flex items-center justify-center space-x-2">
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Connecting...</span>
                      </>
                    ) : (
                      <>
                        <Chrome className="h-5 w-5" />
                        <span>Continue with Google</span>
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                      </>
                    )}
                  </div>
                </Button>

                {/* Privacy notice */}
                <div className="text-center">
                  <p className="text-xs text-gray-500 leading-relaxed">
                    By signing in, you agree to our{" "}
                    <a href="#" className="text-blue-600 hover:underline">
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a href="#" className="text-blue-600 hover:underline">
                      Privacy Policy
                    </a>
                    .
                    <br />
                    We only access email metadata for classification purposes.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-10px) rotate(120deg); }
          66% { transform: translateY(5px) rotate(240deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
