'use client'

import { useState, useEffect } from 'react'
import { Video } from '@/payload-types'

export default function VideoQATab({ video }: { video: Video }) {
  const [question, setQuestion] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedQuestions, setSubmittedQuestions] = useState<NonNullable<Video['qa']>>([])

  useEffect(() => {
    if (video?.qa && Array.isArray(video.qa)) {
      setSubmittedQuestions(video.qa)
    }
  }, [video.qa])

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!question.trim()) {
      alert('Please enter a question')
      return
    }

    if (question.length > 500) {
      alert('Question must be less than 500 characters')
      return
    }

    setIsSubmitting(true)

    try {
      const newQuestion = {
        question: question.trim(),
        status: 'pending' as const,
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/videos/${video.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          qa: [...(video.qa || []), newQuestion],
        }),
      })

      if (!response.ok) {
        throw new Error(`Failed: ${response.status} ${response.statusText}`)
      }

      setQuestion('')
      setSubmittedQuestions((prev) => [newQuestion, ...prev])
      alert('Question submitted successfully!')
    } catch (error) {
      console.error('Error submitting question:', error)
      alert('Failed to submit question. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-4">
      {/* Section 1: Ask Question Form */}
      <div className="mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center mb-6">
            <div className="bg-blue-100 p-3 rounded-xl mr-4">
              <svg
                className="w-7 h-7 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Ask a Question</h3>
              <p className="text-gray-600 text-sm mt-1">Get help from instructor</p>
            </div>
          </div>

          <form onSubmit={handleSubmitQuestion}>
            <div className="mb-6">
              <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-3">
                Your Question <span className="text-red-500">*</span>
              </label>
              <textarea
                id="question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={4}
                maxLength={500}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 resize-none"
                placeholder="Type your question here about this video..."
                required
                disabled={isSubmitting}
              />
              <div className="flex justify-between items-center mt-2">
                <div className="text-xs text-gray-500">
                  Be specific and clear for better answers
                </div>
                <div
                  className={`text-sm ${question.length > 450 ? 'text-red-500' : 'text-gray-500'}`}
                >
                  {question.length}/500
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !question.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow min-w-40 flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  'Submit Question'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Section 2: Questions List */}
      <div className="mt-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center mb-8">
            <div className="bg-blue-100 p-3 rounded-xl mr-4">
              <svg
                className="w-7 h-7 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                ></path>
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Questions & Answers</h3>
              <p className="text-gray-600 text-sm mt-1">
                {submittedQuestions.length} question{submittedQuestions.length !== 1 ? 's' : ''}{' '}
                asked
              </p>
            </div>
          </div>

          {submittedQuestions.length > 0 ? (
            <div className="space-y-6">
              {submittedQuestions.map((item, index) => (
                <div
                  key={item.id || `question-${index}`}
                  className={`p-5 rounded-xl border ${
                    item.status === 'answered' || item.answer
                      ? 'border-green-200 bg-green-50'
                      : 'border-yellow-200 bg-yellow-50'
                  } transition hover:shadow-sm`}
                >
                  <div className="mb-4">
                    <div className="flex">
                      <div className="min-w-10">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                          Q
                        </div>
                      </div>
                      <div className="ml-3 flex-1">
                        <p className="text-gray-800 leading-relaxed">{item.question}</p>
                      </div>
                    </div>
                  </div>

                  {item.answer && (
                    <div className="ml-11 pl-4 border-l-3 border-green-400 mt-4">
                      <div className="flex">
                        <div className="min-w-10">
                          <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold">
                            A
                          </div>
                        </div>
                        <div className="ml-3 flex-1">
                          <p className="text-gray-700 leading-relaxed">{item.answer}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {!item.answer && (
                    <div className="ml-11 flex items-center text-sm text-gray-500 italic">
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        ></path>
                      </svg>
                      Waiting for instructor's response...
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
              <h4 className="text-lg font-medium text-gray-600 mb-2">No Questions Yet</h4>
              <p className="text-gray-500 max-w-md mx-auto">
                Be the first to ask a question about this video!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
