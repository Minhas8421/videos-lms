import React from 'react'
import Link from 'next/link'
import { Video } from '@/payload-types'
import Tabs from '@/app/(frontend)/videos/_components/Tabs'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { PaginatedDocs } from 'payload'
import VideoQATab from '@/app/(frontend)/videos/_components/VideoQATab'

async function getVideoBySlug(slug: string): Promise<Video | null> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SERVER_URL}/api/videos?where[slug][equals]=${slug}`,
  )
  if (!res.ok) return null
  const data: PaginatedDocs<Video> = await res.json()
  return data?.docs?.[0] || null
}

export default async function VideoDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const video = await getVideoBySlug(slug)

  if (!video) {
    return (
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
          <h1 className="text-3xl font-bold text-gray-800 mb-3">Video Not Found</h1>
          <p className="text-gray-500 mb-6">The video you are looking for does not exist.</p>
          <Link
            href="/videos"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition font-medium"
          >
            ← Back to videos
          </Link>
        </div>
      </div>
    )
  }

  const youtubeId = extractYouTubeId(video.videoUrl)

  const tabs = [
    {
      id: 'notes',
      label: 'Notes',
      content: video?.notes ? (
        <div className="p-4">
          <RichText data={video.notes as SerializedEditorState} />
        </div>
      ) : (
        <div className="p-4 text-gray-500">No notes available for this video.</div>
      ),
    },
    {
      id: 'assignment',
      label: 'Assignment',
      content: video?.assignment ? (
        <div className="p-4">
          <RichText data={video.assignment as SerializedEditorState} />
        </div>
      ) : (
        <div className="p-4 text-gray-500">No assignment available for this video.</div>
      ),
    },
    {
      id: 'quiz',
      label: 'Quiz',
      content: <div className="p-4 text-gray-500">No quiz available for this video.</div>,
    },
    {
      id: 'qa',
      label: 'Q/A',
      content: <VideoQATab video={video} />,
    },
  ]

  return (
    <div className="m-8">
      {/* Breadcrumb */}
      <div className="max-w-6xl py-6">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-blue-600 transition">
            Home
          </Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <Link href="/videos" className="hover:text-blue-600 transition">
            Videos
          </Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-gray-800 font-medium">{video.title}</span>
        </nav>
      </div>

      {/* Video Title */}
      {video?.title && (
        <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">{video.title}</h2>
      )}

      {/* Video Player */}
      <div className="relative overflow-hidden rounded-xl bg-black shadow-2xl">
        {youtubeId ? (
          <div className="relative aspect-video">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?modestbranding=1&rel=0&showinfo=0&autoplay=0}`}
              title={video.title}
              className="absolute top-0 left-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            ></iframe>
          </div>
        ) : (
          <div className="relative aspect-video">
            <video
              src={`${process.env.NEXT_PUBLIC_SERVER_URL}/${video.videoUrl}`}
              title={video.title}
              className="w-full h-full"
              controls
              controlsList="nodownload"
              preload="metadata"
            >
              <source src={`${process.env.NEXT_PUBLIC_SERVER_URL}/${video.videoUrl}`} />
              Your browser does not support the video tag.
            </video>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-center">Course Materials</h1>

          <div className="mb-8">
            <Tabs tabs={tabs} defaultTab="notes" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Function to extract YouTube ID from various URL formats
const extractYouTubeId = (url: string): string | null => {
  if (!url) return null

  const patterns = [
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i,
    /youtube\.com\/watch\?v=([^"&?\/\s]{11})/i,
    /youtu\.be\/([^"&?\/\s]{11})/i,
    /youtube\.com\/embed\/([^"&?\/\s]{11})/i,
    /youtube\.com\/v\/([^"&?\/\s]{11})/i,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }

  return null
}
