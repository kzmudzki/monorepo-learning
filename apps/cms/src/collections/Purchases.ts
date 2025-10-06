import type { CollectionConfig } from 'payload';

export const Purchases: CollectionConfig = {
  slug: 'purchases',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['user', 'course', 'amount', 'status', 'createdAt'],
  },
  access: {
    read: ({ req }) => {
      // Users can only see their own purchases, admins see all
      if (req.user?.role === 'admin') return true;
      return {
        user: {
          equals: req.user?.id,
        },
      };
    },
    create: ({ req }) => {
      // Only system (via API key) and admins can create purchases
      return req.user?.role === 'admin';
    },
    update: () => false, // Purchases cannot be updated
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'course',
      type: 'relationship',
      relationTo: 'courses',
      required: true,
    },
    {
      name: 'amount',
      type: 'number',
      required: true,
      min: 0,
      admin: {
        description: 'Amount paid in USD',
      },
    },
    {
      name: 'stripePaymentId',
      type: 'text',
      required: true,
      admin: {
        description: 'Stripe Payment Intent ID',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Completed', value: 'completed' },
        { label: 'Failed', value: 'failed' },
        { label: 'Refunded', value: 'refunded' },
      ],
    },
  ],
};

