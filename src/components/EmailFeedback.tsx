"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CheckCircle,
  XCircle,
  MessageSquare,
  Send,
  ThumbsUp,
} from "lucide-react"

interface EmailFeedbackProps {
  emailId: string
  currentPrediction: string
  subject: string
  content: string
  onFeedbackSent: (label: string) => void
}

const contentClasses = [
  { value: "spam", label: "Spam", color: "text-red-600", bgColor: "bg-red-50", icon: XCircle },
  { value: "ham", label: "Legitimate", color: "text-green-600", bgColor: "bg-green-50", icon: CheckCircle },
  { value: "ad", label: "Ad", color: "text-blue-600", bgColor: "bg-blue-50", icon: MessageSquare },
  { value: "important", label: "Important", color: "text-purple-600", bgColor: "bg-purple-50", icon: MessageSquare },
  { value: "urgent", label: "Urgent", color: "text-yellow-600", bgColor: "bg-yellow-50", icon: MessageSquare },
  { value: "transactional", label: "Transactional", color: "text-orange-600", bgColor: "bg-orange-50", icon: MessageSquare },
  { value: "personal", label: "Personal", color: "text-indigo-600", bgColor: "bg-indigo-50", icon: MessageSquare },
  { value: "job", label: "Work/Business", color: "text-gray-600", bgColor: "bg-gray-50", icon: MessageSquare },
]

const EmailFeedback: React.FC<EmailFeedbackProps> = ({
  emailId,
  subject,
  content,
  currentPrediction,
  onFeedbackSent,
}) => {
  const [showFeedback, setShowFeedback] = useState(
    currentPrediction !== "spam" && currentPrediction !== "ham"
  )
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [feedbackSent, setFeedbackSent] = useState(false)

  const sendFeedback = async (data: any) => {
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        console.error("Failed to send feedback")
        return false
      }
      return true
    } catch (err) {
      console.error("Feedback error:", err)
      return false
    }
  }

  const handleQuickFeedback = async (label: "spam" | "ham", isCorrect = false) => {
    if (loading) return
    setLoading(true)
    const success = await sendFeedback({
      emailId,
      subject,
      content,
      label,
      isCorrect,
      timestamp: new Date().toISOString(),
    })
    if (success) {
      setFeedbackSent(true)
      onFeedbackSent(label)
    }
    setLoading(false)
  }

  const handleDetailedFeedback = async () => {
    if (!selectedClass || loading) return
    setLoading(true)
    const success = await sendFeedback({
      emailId,
      subject,
      content,
      label: selectedClass,
      detailed: true,
      previousPrediction: currentPrediction,
      timestamp: new Date().toISOString(),
    })
    if (success) {
      setFeedbackSent(true)
      setShowFeedback(false)
      onFeedbackSent(selectedClass)
    }
    setLoading(false)
  }

  if (feedbackSent) {
    return (
      <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-3 py-2 rounded-lg">
        <CheckCircle className="h-4 w-4" />
        <span className="text-sm font-medium">Thank you!</span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {!showFeedback ? (
        <>
          <div className="text-sm text-gray-600 mb-2">
            Is this classification correct?
          </div>
          <div className="flex flex-col gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={loading}
              onClick={() =>
                handleQuickFeedback(currentPrediction as "spam" | "ham", true)
              }
              className="hover:bg-green-100 text-green-600 h-8 px-3 justify-start"
            >
              <ThumbsUp className="h-3 w-3 mr-2" />
              <span className="text-xs">Yes, correct</span>
            </Button>

            {/* <div className="flex gap-2">
              {currentPrediction !== "ham" && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={loading}
                  onClick={() => handleQuickFeedback("ham")}
                  className="hover:bg-green-100 text-green-600 h-8 px-2 flex-1"
                >
                  <CheckCircle className="h-3 w-3 mr-1" />
                  <span className="text-xs">Legitimate</span>
                </Button>
              )}
              {currentPrediction !== "spam" && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={loading}
                  onClick={() => handleQuickFeedback("spam")}
                  className="hover:bg-red-100 text-red-600 h-8 px-2 flex-1"
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  <span className="text-xs">Spam</span>
                </Button>
              )}
            </div> */}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFeedback(true)}
              className="hover:bg-blue-100 text-blue-600 h-8 px-3 justify-start"
            >
              <MessageSquare className="h-3 w-3 mr-2" />
              <span className="text-xs">Choose different category</span>
            </Button>
          </div>
        </>
      ) : (
        <div className="space-y-3 p-3 bg-gray-50 rounded-lg border">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm text-gray-900">Select Correct Category</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFeedback(false)}
              className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
            >
              ×
            </Button>
          </div>

          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-full bg-white">
              <SelectValue placeholder="Choose the correct category..." />
            </SelectTrigger>
            <SelectContent>
              {contentClasses.map((cls) => {
                const IconComponent = cls.icon
                return (
                  <SelectItem key={cls.value} value={cls.value}>
                    <div className="flex items-center space-x-2">
                      <IconComponent className={`h-3 w-3 ${cls.color}`} />
                      <span>{cls.label}</span>
                    </div>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>

          {selectedClass && (
            <div className="space-y-2">
              <div className="text-xs text-gray-600">
                Correcting from <span className="font-medium">{currentPrediction}</span> to{" "}
                <span className="font-medium">{contentClasses.find((c) => c.value === selectedClass)?.label}</span>
              </div>
              <Button
                onClick={handleDetailedFeedback}
                disabled={loading}
                size="sm"
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Send className="h-3 w-3" />
                    <span>Submit Correction</span>
                  </div>
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default EmailFeedback
