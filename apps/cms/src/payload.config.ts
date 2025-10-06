import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import path from 'path';

// Collections
import { Users } from './collections/Users';
import { Courses } from './collections/Courses';
import { Videos } from './collections/Videos';
import { Purchases } from './collections/Purchases';
import { Media } from './collections/Media';

export default buildConfig({
  serverURL: process.env.PAYLOAD_URL || 'http://localhost:3001',
  admin: {
    user: Users.slug,
  },
  collections: [Users, Courses, Videos, Purchases, Media],
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET || 'your-secret-key',
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
    },
  }),
  cors: [process.env.CORS_ORIGIN || 'http://localhost:3000'],
});

