# Resource Tracker — Phase 1

A personal resource tracking app built with Next.js, MongoDB, and AWS S3.

## Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB (via Mongoose)
- **Storage**: AWS S3 (via AWS SDK v3)
- **Validation**: Zod
- **Forms**: React Hook Form + @hookform/resolvers
- **Data fetching**: TanStack Query (React Query)

---

## Getting started

### 1. Clone and install

```bash
git clone <your-repo>
cd resource-tracker
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# MongoDB — local or Atlas URI
MONGODB_URI=mongodb://localhost:27017/resource-tracker

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. AWS S3 bucket setup

1. Create an S3 bucket in your region
2. Enable public access block (files are served via presigned URLs, not public)
3. Create an IAM user with `AmazonS3FullAccess` (or a scoped policy for just this bucket)
4. Generate access keys and paste into `.env.local`

**Scoped IAM policy** (recommended over full access):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    }
  ]
}
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project structure

```
resource-tracker/
├── app/
│   ├── api/
│   │   ├── projects/
│   │   │   ├── route.ts                  # GET list, POST create
│   │   │   └── [id]/
│   │   │       ├── route.ts              # GET, PATCH, DELETE
│   │   │       ├── categories/route.ts   # GET categories for project
│   │   │       ├── resources/route.ts    # GET resources for project
│   │   │       └── search/route.ts       # GET search within project
│   │   ├── categories/
│   │   │   ├── route.ts                  # POST create
│   │   │   └── [id]/route.ts             # PATCH, DELETE
│   │   └── resources/
│   │       ├── route.ts                  # POST create/upload
│   │       └── [id]/
│   │           ├── route.ts              # GET, PATCH, DELETE
│   │           └── download/route.ts     # GET presigned download URL
├── models/
│   ├── Project.ts
│   ├── Category.ts
│   └── Resource.ts
├── lib/
│   ├── mongodb.ts          # Mongoose connection singleton
│   ├── s3.ts               # S3 upload/delete/presign helpers
│   ├── metadata.ts         # URL metadata scraper (og:title etc.)
│   ├── validators.ts       # Zod schemas for all inputs
│   ├── api-response.ts     # Standardized response helpers
│   └── api/
│       ├── client.ts       # Axios instance
│       ├── projects.ts     # Projects API functions
│       ├── categories.ts   # Categories API functions
│       └── resources.ts    # Resources API functions
└── hooks/
    ├── useProjects.ts      # TanStack Query hooks for projects
    ├── useCategories.ts    # TanStack Query hooks for categories
    └── useResources.ts     # TanStack Query hooks for resources
```

---

## API reference

### Projects

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/projects` | List all projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project |
| PATCH | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project + cascade |

### Resources

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/projects/:id/resources` | List resources (filter by category/type) |
| POST | `/api/resources` | Create resource (JSON or multipart) |
| GET | `/api/resources/:id` | Get resource |
| PATCH | `/api/resources/:id` | Update resource |
| DELETE | `/api/resources/:id` | Delete resource + S3 file |
| GET | `/api/resources/:id/download` | Get presigned download URL |
| GET | `/api/projects/:id/search?q=` | Search resources |

### Categories

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/projects/:id/categories` | List categories for project |
| POST | `/api/categories` | Create category |
| PATCH | `/api/categories/:id` | Rename category |
| DELETE | `/api/categories/:id` | Delete category |

---

## Resource types

| Type | How created | Stored where |
|------|-------------|--------------|
| LINK | JSON with `sourceUrl` | MongoDB; metadata fetched from URL |
| NOTE | JSON with `content` | MongoDB |
| FILE | Multipart form upload | S3 + MongoDB metadata |
| IMAGE | Multipart form upload | S3 + MongoDB metadata |
| VIDEO | Multipart form upload or URL | S3 + MongoDB metadata |

---

## File upload size limit

Set in `next.config.ts` via `serverActions.bodySizeLimit`. Default: **50 MB**.
Change to suit your needs.

---

## Frontend (complete)

- App layout with TanStack Query provider + toast notifications
- `/projects` — dashboard listing all projects, create/edit/delete
- `/projects/[id]` — project workspace: sidebar, category panel, resource grid, search
- Resource dialog supporting all 5 types (Link, Note, File, Image, Video) with:
  - URL metadata auto-fetch for links (handled server-side on save)
  - Drag-and-drop file uploader with progress bar
  - Category multi-select and tag input
- Debounced search (300ms) within the active project
- Category filtering with live resource counts
- Confirm dialogs for destructive actions (delete project/category/resource)
- Loading skeletons for projects, categories, and resources
- Built on Radix UI primitives (Dialog, Select, DropdownMenu, Toast, Label, Separator)
- Zero TypeScript errors, verified production build (`npm run build`)

## Known limitations / next steps

- No authentication (matches Phase 1 spec — single-user app)
- No responsive/mobile breakpoints yet (desktop-first layout)
- Video resources currently only support file upload, not external video URLs
- Search uses MongoDB `$text` index with a regex fallback; both require a live MongoDB connection to test
