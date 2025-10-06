import type { CollectionConfig } from 'payload';

export const Courses: CollectionConfig = {
  slug: 'courses',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'price', 'status', 'creator'],
  },
  access: {
    read: () => true,
    create: ({ req }) => {
      // Only creators and admins can create courses
      return ['creator', 'admin'].includes(req.user?.role || '');
    },
    update: ({ req, data }) => {
      // Users can update their own courses, admins can update any
      if (req.user?.role === 'admin') return true;
      return data?.creator === req.user?.id;
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL-friendly version of the title',
      },
    },
    {
      name: 'description',
      type: 'richText',
      required: true,
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
      admin: {
        description: 'Price in USD',
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'creator',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        condition: (data, siblingData, { user }) => user?.role === 'admin',
      },
    },
    {
      name: 'category',
      type: 'text',
      admin: {
        description: 'E.g., Beginner, Advanced, Amigurumi, etc.',
      },
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Archived', value: 'archived' },
      ],
      access: {
        update: ({ req }) => {
          // Only admins can publish courses
          if (req.user?.role === 'admin') return true;
          return false;
        },
      },
    },
    {
      name: 'videos',
      type: 'array',
      fields: [
        {
          name: 'video',
          type: 'relationship',
          relationTo: 'videos',
          required: true,
        },
      ],
    },
  ],
};

