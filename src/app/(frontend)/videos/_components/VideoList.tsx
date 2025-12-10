'use client'

import { useState, useEffect } from 'react'
import { Media, Video } from '@/payload-types'
import Link from 'next/link'
import Image from 'next/image'
import { PaginatedDocs } from 'payload'

export default function VideoList() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await fetch('/api/videos?limit=50&sort=-createdAt')
        const data: PaginatedDocs<Video> = await res.json()
        setVideos(data.docs)
      } catch (error) {
        console.error('Error fetching videos:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchVideos()
  }, [])

  // YouTube thumbnail URL generate function
  const getYouTubeThumbnail = (url: string): string | null => {
    if (!url || typeof url !== 'string') return null

    try {
      const youtubeId = url.match(
        /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/,
      )

      if (youtubeId && youtubeId[1]) {
        return `https://img.youtube.com/vi/${youtubeId[1]}/hqdefault.jpg`
      }
    } catch (error) {
      console.error('Error extracting YouTube thumbnail:', error)
    }
    return null
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {videos.length === 0 ? (
          <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100">
            <div className="text-center bg-white p-10 rounded-3xl shadow-xl">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-10 h-10 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-3">No Videos Available</h1>
              <p className="text-gray-500 mb-6">New videos will be available shortly.</p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition font-medium"
              >
                ← Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="bg-white rounded-xl shadow p-4">
                <h2 className="text-xl font-semibold mb-4 text-gray-800">
                  All Videos ({videos.length})
                </h2>

                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                  {videos.map((video) => {
                    const videoId = video.id
                    const videoTitle = video.title || 'Untitled Video'
                    const videoUrl = video.videoUrl || ''
                    const videoPoster = video.poster as Media | undefined
                    const thumbnailUrl = videoPoster?.url || getYouTubeThumbnail(videoUrl)

                    return (
                      <Link href={`/videos/${video.slug}`} key={videoId}>
                        <div className="p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition-all ring-2 ring-blue-500 bg-blue-50 my-5">
                          <div className="flex gap-3">
                            <div className="shrink-0">
                              {thumbnailUrl ? (
                                <Image
                                  src={thumbnailUrl}
                                  alt={videoTitle}
                                  className="w-20 h-12 object-cover rounded"
                                  width={videoPoster?.width || 80}
                                  height={videoPoster?.height || 48}
                                />
                              ) : (
                                <div className="w-20 h-12 bg-gray-300 rounded flex items-center justify-center">
                                  <svg
                                    className="w-6 h-6 text-gray-500"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-gray-800 truncate">{videoTitle}</h3>
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(video.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
