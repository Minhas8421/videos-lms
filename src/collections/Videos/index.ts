import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

export const Videos: CollectionConfig = {
  slug: 'videos',
  admin: {
    useAsTitle: 'title',
    description: 'Manage the videos',
  },
  access: {
    read: () => true,
    update: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Video Title',
    },
    {
      name: 'videoUrl',
      type: 'text',
      required: true,
      label: 'Video URL OR File Path',
      admin: {
        description:
          'For internal video file only => File must be in /public folder. Enter only filename (e.g: welcome-video.mp4) in above field.',
      },
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Thumbnail Image',
    },
    {
      name: 'notes',
      type: 'richText',
      label: 'Notes',
    },
    {
      name: 'assignment',
      type: 'richText',
      label: 'Assignment',
    },
    {
      name: 'qa',
      type: 'array',
      label: 'Q/A',
      fields: [
        {
          name: 'question',
          type: 'text',
          required: true,
          label: 'Question',
        },
        {
          name: 'answer',
          type: 'textarea',
          label: 'Answer',
        },
        {
          name: 'status',
          type: 'select',
          label: 'Status',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Answered', value: 'answered' },
          ],
          defaultValue: 'pending',
        },
      ],
    },
    slugField(),
  ],
}
