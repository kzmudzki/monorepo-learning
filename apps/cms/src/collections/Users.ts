import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  access: {
    read: () => true,
    create: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'user',
      options: [
        { label: 'User', value: 'user' },
        { label: 'Creator', value: 'creator' },
        { label: 'Admin', value: 'admin' },
      ],
      access: {
        update: ({ req }) => {
          // Only admins can change roles
          return req.user?.role === 'admin';
        },
      },
    },
  ],
};

