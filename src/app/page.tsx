"use client"

import { useSession, signOut } from "next-auth/react"
import { useState, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Mail,
  LogOut,
  RefreshCw,
  Shield,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  Inbox,
  Search,
  Filter,
  Download,
  TrendingUp,
  Clock,
  Zap,
} from "lucide-react"
import Login from "@/components/login-button"
import EmailFeedback from "@/components/EmailFeedback"

interface Email {
  id: string
  snippet: string
  subject: string
  prediction: string
  probabilities: Record<string, number>
  timestamp?: string
  sender?: string
}

// Helper function to safely parse timestamp
const parseTimestamp = (internalDate: string | number): string => {
  try {
    if (!internalDate) return new Date().toISOString()

    // Gmail internalDate is in milliseconds
    const timestamp = typeof internalDate === "string" ? Number.parseInt(internalDate, 10) : internalDate

    if (isNaN(timestamp)) {
      console.warn("Invalid timestamp:", internalDate)
      return new Date().toISOString()
    }

    const date = new Date(timestamp)

    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.warn("Invalid date from timestamp:", timestamp)
      return new Date().toISOString()
    }

    return date.toISOString()
  } catch (error) {
    console.warn("Error parsing timestamp:", internalDate, error)
    return new Date().toISOString()
  }
}

// Helper function to format date for display
const formatDate = (isoString: string): string => {
  try {
    const date = new Date(isoString)
    if (isNaN(date.getTime())) return "Unknown date"

    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    } else if (diffDays === 1) {
      return "Yesterday"
    } else if (diffDays < 7) {
      return `${diffDays} days ago`
    } else {
      return date.toLocaleDateString()
    }
  } catch (error) {
    console.warn("Error formatting date:", isoString, error)
    return "Unknown date"
  }
}

export default function Home() {
  const { data: session, status } = useSession()
  const [emails, setEmails] = useState<Email[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [sortBy, setSortBy] = useState("recent")

  // Memoized filtered and sorted emails
  const filteredEmails = useMemo(() => {
    let filtered = emails

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (email) =>
          email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
          email.snippet.toLowerCase().includes(searchTerm.toLowerCase()) ||
          email.sender?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Apply type filter
    if (filterType !== "all") {
      filtered = filtered.filter((email) => email.prediction === filterType)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "subject":
          return a.subject.localeCompare(b.subject)
        case "confidence":
          const aConf = a.probabilities[a.prediction] || 0
          const bConf = b.probabilities[b.prediction] || 0
          return bConf - aConf
        case "recent":
        default:
          // Sort by timestamp if available, otherwise keep original order
          if (a.timestamp && b.timestamp) {
            return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          }
          return 0
      }
    })

    return filtered
  }, [emails, searchTerm, filterType, sortBy])

  // Statistics
  const stats = useMemo(() => {
    const total = emails.length
    const spam = emails.filter((e) => e.prediction === "spam").length
    const ham = emails.filter((e) => e.prediction !== "spam").length
    const promotional = emails.filter((e) => e.prediction === "ad").length
    const newsletter = emails.filter((e) => e.prediction === "newsletter").length
    const avgConfidence =
      emails.length > 0
        ? emails.reduce((acc, email) => acc + (email.probabilities[email.prediction] || 0), 0) / emails.length
        : 0

    return { total, spam, ham, promotional, newsletter, avgConfidence }
  }, [emails])

  const fetchEmails = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      setEmails([])
      setProgress(0)

      // Fetch email list
      setProgress(10)
      const res = await fetch("/api/gmail")
      if (!res.ok) throw new Error("Failed to fetch emails")
      const data = await res.json()

      const messageIds = data.messages.map((m: any) => m.id)
      const batchSize = 20
      const batches = []

      for (let i = 0; i < messageIds.length; i += batchSize) {
        batches.push(messageIds.slice(i, i + batchSize))
      }

      setProgress(30)
      let allMessages: any[] = []

      // Process batches with progress updates
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i]
        const batchPromises = batch.map(async (id: string) => {
          const msgRes = await fetch(`/api/gmail/message?id=${id}`)
          if (!msgRes.ok) throw new Error(`Failed to fetch message ${id}`)
          return msgRes.json()
        })

        const batchResults = await Promise.all(batchPromises)
        allMessages = [...allMessages, ...batchResults]

        // Update progress
        const progressValue = 30 + ((i + 1) / batches.length) * 40
        setProgress(progressValue)
      }

      const emailData = allMessages.map((msg) => {
        // Safely extract headers
        const headers = msg.payload?.headers || []
        const subject = headers.find((h: any) => h.name === "Subject")?.value || "No Subject"
        const sender = headers.find((h: any) => h.name === "From")?.value || "Unknown Sender"

        // Safely parse timestamp
        const timestamp = parseTimestamp(msg.internalDate)

        return {
          id: msg.id,
          snippet: msg.snippet || "No content preview available",
          subject,
          sender,
          timestamp,
        }
      })

      setProgress(80)

      // Get predictions
      const predRes = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emails: emailData.map((e) => e.snippet),
        }),
      })

      if (!predRes.ok) throw new Error("Prediction failed")
      const preds = await predRes.json()

      setProgress(100)

      setEmails(
        emailData.map((email, i) => ({
          ...email,
          prediction: Array.isArray(preds.predictions) ? (preds.predictions[i] ?? "unknown") : "unknown",
          probabilities: Array.isArray(preds.probabilities) ? (preds.probabilities[i] ?? {}) : {},
        })),
      )
    } catch (error: any) {
      console.error("fetchEmails error:", error)
      setError(error.message)
    } finally {
      setLoading(false)
      setProgress(0)
    }
  }, [])

  const exportResults = useCallback(() => {
    const csvContent = [
      ["Subject", "Sender", "Prediction", "Confidence", "Date", "Content Preview"].join(","),
      ...emails.map((email) =>
        [
          `"${email.subject.replace(/"/g, '""')}"`,
          `"${email.sender?.replace(/"/g, '""') || "Unknown"}"`,
          email.prediction,
          ((email.probabilities[email.prediction] || 0) * 100).toFixed(1) + "%",
          email.timestamp ? formatDate(email.timestamp) : "Unknown",
          `"${email.snippet.substring(0, 100).replace(/"/g, '""')}..."`,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `email-classification-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [emails])




  const [prediction, setPrediction] = useState("spam") // ou ham, etc.

  const handleFeedbackSent = (newLabel: string) => {
    console.log("Feedback envoyé avec la nouvelle étiquette :", newLabel)
    setPrediction(newLabel) // Met à jour la prédiction affichée, par exemple
  }


  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="flex items-center justify-center p-8">
            <div className="flex items-center space-x-3">
              <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-lg font-medium">Loading session...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session) {
    return <Login />
  }
// console.log(filteredEmails.map((email, index) => (email.id,email.prediction)

// ))
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-4 max-w-7xl">
        {/* Header */}
        <Card className="mb-6 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={session.user?.image || "/placeholder.svg"} alt={session.user?.name} />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {session.user?.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{session.user?.name} Agrar</h1>
                  <p className="text-gray-600 flex items-center text-sm">
                    <Mail className="h-4 w-4 mr-1" />
                    {session.user?.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {emails.length > 0 && (
                  <Button
                    onClick={exportResults}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2 bg-transparent"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export CSV</span>
                  </Button>
                )}
                <Button
                  onClick={() => signOut()}
                  variant="outline"
                  className="flex items-center space-x-2 hover:bg-red-50 hover:border-red-200 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Section */}
        <Card className="mb-6 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Inbox className="h-5 w-5 text-blue-600" />
              <span>Email Classification</span>
            </CardTitle>
            <CardDescription>Fetch and analyze your latest emails for spam detection</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                onClick={fetchEmails}
                disabled={loading}
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Fetch & Analyze Emails
                  </>
                )}
              </Button>

              {loading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Processing emails...</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <strong>Error:</strong> {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Loading Skeleton */}
        {loading && emails.length === 0 && (
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {emails.length > 0 && (
          <div className="space-y-6">
            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-lg font-bold text-gray-900">{stats.total}</p>
                      <p className="text-xs text-gray-600">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-lg font-bold text-gray-900">{stats.ham}</p>
                      <p className="text-xs text-gray-600">Legitimate</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <ShieldAlert className="h-5 w-5 text-red-600" />
                    <div>
                      <p className="text-lg font-bold text-gray-900">{stats.spam}</p>
                      <p className="text-xs text-gray-600">Spam</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="text-lg font-bold text-gray-900">{stats.promotional}</p>
                      <p className="text-xs text-gray-600">Promotional</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-5 w-5 text-orange-600" />
                    <div>
                      <p className="text-lg font-bold text-gray-900">{(stats.avgConfidence * 100).toFixed(1)}%</p>
                      <p className="text-xs text-gray-600">Avg Confidence</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filter Controls */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search emails by subject, content, or sender..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-40">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="spam">Spam Only</SelectItem>
                        <SelectItem value="ham">Legitimate Only</SelectItem>
                        <SelectItem value="promotional">Promotional</SelectItem>
                        <SelectItem value="newsletter">Newsletter</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-40">
                        <Clock className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="recent">Most Recent</SelectItem>
                        <SelectItem value="subject">By Subject</SelectItem>
                        <SelectItem value="confidence">By Confidence</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {(searchTerm || filterType !== "all") && (
                  <div className="mt-3 text-sm text-gray-600">
                    Showing {filteredEmails.length} of {emails.length} emails
                    {searchTerm && ` matching "${searchTerm}"`}
                    {filterType !== "all" && ` filtered by ${filterType}`}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Email List with Tabs */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center space-x-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <span>Classified Emails</span>
                  </span>
                  <Badge variant="secondary" className="text-sm">
                    {filteredEmails.length} emails
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Tabs defaultValue="list" className="w-full">
                  {/* <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="list">List View</TabsTrigger>
                    <TabsTrigger value="compact">Compact View</TabsTrigger>
                  </TabsList> */}

                  <TabsContent value="list" className="mt-0">
                    <div className="max-h-[600px] overflow-y-auto">
                      <div className="divide-y divide-gray-100">
                        {filteredEmails.map((email, index) => (
                          <div key={email.id} className="p-4 hover:bg-gray-50/50 transition-colors">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                              <div className="lg:col-span-2 space-y-2">
                                <div className="flex items-center space-x-2 mb-2">
                                  <h3 className="font-semibold text-gray-900 truncate text-sm">{email.subject}</h3>
                                  <Badge
                                    variant={email.prediction === "spam" ? "destructive" : "default"}
                                    className="shrink-0 text-xs"
                                  >
                                    {email.prediction === "spam" ? (
                                      <ShieldAlert className="h-3 w-3 mr-1" />
                                    ) : (
                                      <CheckCircle2 className="h-3 w-3 mr-1" />
                                    )}
                                    {email.prediction}
                                    {/* {email.probabilities[email.prediction] &&
                                      ` (${(email.probabilities[email.prediction] * 100).toFixed(1)}%)`} */}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                                  <span>From: {email.sender}</span>
                                  {email.timestamp && <span>{formatDate(email.timestamp)}</span>}
                                </div>
                                <p className="text-gray-600 text-sm line-clamp-2">{email.snippet}</p>
                              </div>
                              <div className="lg:col-span-1">
                                
                              <EmailFeedback
  emailId={email.id}
  currentPrediction={email.prediction}
  subject={email.subject}
  content={email.snippet}
  onFeedbackSent={(label) => console.log("Feedback sent with label:", label)}
/>

                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  {/* <TabsContent value="compact" className="mt-0">
                    <div className="max-h-[600px] overflow-y-auto">
                      <div className="divide-y divide-gray-100">
                        {filteredEmails.map((email) => (
                          <div key={email.id} className="p-3 hover:bg-gray-50/50 transition-colors">
                            <div className="flex items-center justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2">
                                  <h3 className="font-medium text-gray-900 truncate text-sm">{email.subject}</h3>
                                  <Badge
                                    variant={email.prediction === "spam" ? "destructive" : "default"}
                                    className="shrink-0 text-xs"
                                  >
                                    {email.prediction}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-500">
                                  <span className="truncate">{email.sender}</span>
                                  {email.timestamp && <span>{formatDate(email.timestamp)}</span>}
                                </div>
                              </div>
                              <div className="ml-4">
                                <EmailFeedback
                                  emailId={email.id}
                                  currentPrediction={email.prediction}
                                  onFeedbackSent={(newLabel) => {
                                    setEmails((prev) =>
                                      prev.map((e) => (e.id === email.id ? { ...e, prediction: newLabel } : e)),
                                    )
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent> */}
                </Tabs>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
