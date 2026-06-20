# Resource Tracker — Frontend Build Brief

## Overview

The backend is complete with all CRUD operations, file uploads, search, and metadata extraction. The frontend must provide:

1. **Layout system** — sidebar navigation, main content area
2. **Project management** — list, create, edit, delete
3. **Resource management** — create (5 types), list, edit, delete, download
4. **Category management** — create, rename, delete, filter
5. **Search** — within current project
6. **File uploads** — drag-and-drop, progress indication
7. **State management** — TanStack Query for server state, React local state for UI

---

## Page Structure

### Page Hierarchy

```
/
├── page.tsx (redirects to /projects or shows empty state)
├── projects/
│   ├── page.tsx (dashboard: lists all projects)
│   └── [id]/
│       └── page.tsx (project detail: resources list view)
```

### Root Layout (RootLayout)

**File:** `app/layout.tsx`

**Responsibilities:**
- Query provider wrapper
- Toast provider
- Global error boundary (optional)
- Return `html` and `body`

**Props:**
```typescript
interface RootLayoutProps {
  children: React.ReactNode
}
```

**Children passed:**
- All page content

---

## Route Pages

### 1. Projects List Page

**File:** `app/projects/page.tsx`

**Purpose:** Dashboard showing all projects

**Responsibilities:**
- Fetch all projects on load
- Display project grid or list
- Show project actions: view, edit, delete
- Show "Create Project" button/modal
- Redirect to `/projects/[id]` on project select

**API Calls:**
```
GET /api/projects
POST /api/projects
PATCH /api/projects/:id
DELETE /api/projects/:id
```

**Data Structure:**
```typescript
interface ProjectsPageProps {}

interface ProjectCardProps {
  project: Project
  onDelete: (id: string) => Promise<void>
  onEdit: (id: string, data: UpdateProjectInput) => Promise<void>
}
```

**Key States:**
- `isLoading` (fetching projects)
- `projects` (list)
- `selectedProject` (for edit modal)
- `isDialogOpen` (create/edit modal)
- `error` (fetch/mutation errors)

**UI Elements:**
- Grid of project cards (name, description, creation date, resource count)
- Card actions: View (link), Edit (modal), Delete (with confirmation)
- "+ New Project" button → opens modal
- Modal for create/edit with fields: name, description

---

### 2. Project Detail Page

**File:** `app/projects/[id]/page.tsx`

**Purpose:** Main workspace for a project — shows resources, categories, search

**Responsibilities:**
- Fetch project details
- Fetch all resources for project
- Fetch all categories for project
- Handle category filtering
- Handle search within project
- Show "Add Resource" button
- Show project breadcrumb/header
- Sidebar for categories and project switcher

**API Calls:**
```
GET /api/projects/:id
GET /api/projects/:id/categories
GET /api/projects/:id/resources
GET /api/projects/:id/search?q=
POST /api/resources
PATCH /api/resources/:id
DELETE /api/resources/:id
GET /api/resources/:id/download
```

**Data Structure:**
```typescript
interface ProjectDetailPageProps {
  params: Promise<{ id: string }>
}
```

**Key States:**
- `projectId` (from params)
- `project` (details)
- `resources` (filtered list)
- `categories` (all)
- `selectedCategory` (active filter)
- `searchQuery` (text input)
- `isSearching` (debounced search state)
- `activeResourceId` (for expand/detail view)
- `isAddResourceModalOpen`
- `editingResourceId` (for edit modal)

---

## Component Structure

### Layout Components

#### 1. Sidebar (Left Panel)

**File:** `components/Sidebar.tsx`

**Props:**
```typescript
interface SidebarProps {
  projects: Project[]
  activeProjectId: string
  onProjectSelect: (id: string) => void
  onCreateProject: () => void
  onDeleteProject: (id: string) => Promise<void>
}
```

**Features:**
- List all projects with project-color dots
- Highlight active project
- Hover actions: more menu (edit, delete)
- "+ New Project" button
- Responsive: collapse on mobile

**Styling:** Fixed left sidebar, ~220px width, scrollable project list

---

#### 2. Category Panel (Left of Main Area)

**File:** `components/CategoryPanel.tsx`

**Props:**
```typescript
interface CategoryPanelProps {
  projectId: string
  categories: Category[]
  activeCategory: string | null
  onSelectCategory: (categoryId: string | null) => void
  onCreateCategory: () => void
  onDeleteCategory: (id: string) => Promise<void>
  onRenameCategory: (id: string, newName: string) => Promise<void>
  resourceCounts: { [categoryId: string]: number } // count per category
}
```

**Features:**
- Show "All resources" with count
- List categories with count badges
- Highlight active category
- Hover actions: more menu (rename, delete)
- "+ New Category" button
- Responsive: hide on mobile below 768px

**Styling:** Fixed left panel, ~180px width, scrollable

---

#### 3. Resource List / Grid

**File:** `components/ResourceGrid.tsx` or `components/ResourceList.tsx`

**Props:**
```typescript
interface ResourceGridProps {
  resources: Resource[]
  isLoading: boolean
  isEmpty: boolean
  onResourceClick: (id: string) => void
  onEditClick: (id: string) => void
  onDeleteClick: (id: string) => Promise<void>
  onDownloadClick?: (id: string) => Promise<void> // for FILE/IMAGE/VIDEO
  pagination?: {
    page: number
    total: number
    limit: number
    pages: number
  }
  onPageChange?: (page: number) => void
}
```

**Features:**
- Card layout (similar to mockup)
- Type badge (Link, Note, File, Image, Video) with color
- Title, description, categories, tags
- Created date
- Hover: Edit, Delete actions
- Empty state message
- Loading skeleton
- Pagination (if needed)

**Card Structure:**
```
┌─────────────────────────────────────────┐
│ Title                          [Edit Delete] │
├─────────────────────────────────────────┤
│ Description...                          │
├─────────────────────────────────────────┤
│ [Type] [Cat1] [Cat2] [tag1] [tag2]  Date│
└─────────────────────────────────────────┘
```

---

### Modal / Dialog Components

#### 1. Create/Edit Project Modal

**File:** `components/dialogs/ProjectDialog.tsx`

**Props:**
```typescript
interface ProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: Project // undefined = create, defined = edit
  onSubmit: (data: CreateProjectInput | UpdateProjectInput) => Promise<void>
  isLoading?: boolean
}
```

**Form Fields:**
- Name (required, max 100)
- Description (optional, max 500)

**Buttons:**
- Cancel
- Create/Save (loading state)

---

#### 2. Create/Edit Resource Modal

**File:** `components/dialogs/ResourceDialog.tsx`

**Props:**
```typescript
interface ResourceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  resource?: Resource // undefined = create, defined = edit
  categories: Category[]
  onSubmit: (data: CreateResourceInput | FormData) => Promise<void>
  isLoading?: boolean
}
```

**Form Fields (dynamic based on type):**

**Type: LINK**
- URL (required, valid URL)
- Title (auto-filled from metadata, editable)
- Description (auto-filled from metadata, editable)
- Categories (multi-select)
- Tags (comma-separated, lowercased)
- Metadata preview: thumbnail (if available)

**Type: NOTE**
- Title (required)
- Content (required, textarea, Markdown-friendly)
- Categories (multi-select)
- Tags (comma-separated)

**Type: FILE / IMAGE / VIDEO**
- File input (drag-and-drop or click)
- Title (optional, defaults to filename)
- Description (optional)
- Categories (multi-select)
- Tags (comma-separated)
- Upload progress bar
- Allowed MIME types: `.pdf`, `.docx`, `.pptx`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.mp4`

**Type Selection:**
- Radio buttons or select dropdown
- Show when type changes (or at top of form)

**Buttons:**
- Cancel
- Save/Upload (loading state with progress)

---

#### 3. Create Category Modal

**File:** `components/dialogs/CategoryDialog.tsx`

**Props:**
```typescript
interface CategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  category?: Category // undefined = create, defined = rename
  onSubmit: (name: string) => Promise<void>
  isLoading?: boolean
}
```

**Form Fields:**
- Name (required, max 80, must be unique within project)

**Buttons:**
- Cancel
- Create/Rename (loading state)

---

#### 4. Confirm Delete Dialog

**File:** `components/dialogs/ConfirmDialog.tsx` (reusable)

**Props:**
```typescript
interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmText?: string // default "Delete"
  cancelText?: string // default "Cancel"
  isDangerous?: boolean // red button
  isLoading?: boolean
  onConfirm: () => Promise<void>
}
```

---

### Feature Components

#### 1. Search Bar

**File:** `components/SearchBar.tsx`

**Props:**
```typescript
interface SearchBarProps {
  projectId: string
  onSearch: (results: Resource[]) => void
  isLoading?: boolean
  placeholder?: string
}
```

**Features:**
- Text input with debounce (300ms)
- Search icon
- Clear button (if text entered)
- Calls `GET /api/projects/:id/search?q=`
- Shows loading state
- Shows "No results" message

**Behavior:**
- As user types, debounce search request
- Update results in real-time
- Reset to full resource list if search cleared

---

#### 2. Category Filter

**File:** `components/CategoryFilter.tsx` (or part of CategoryPanel)

**Features:**
- Show all resources count
- Show each category with count
- Highlight active
- On click: filter resources by category
- "All resources" button to clear filter

---

#### 3. Resource Type Selector

**File:** `components/ResourceTypeSelector.tsx`

**Props:**
```typescript
interface ResourceTypeSelectorProps {
  value: ResourceType
  onChange: (type: ResourceType) => void
  disabled?: boolean
}
```

**Display:**
- 5 radio buttons or select dropdown
- Show icon + label for each type
- Show description on hover

---

#### 4. File Uploader

**File:** `components/FileUploader.tsx`

**Props:**
```typescript
interface FileUploaderProps {
  accept?: string // MIME types or extensions
  maxSize?: number // bytes, default 50MB
  onSelect: (file: File) => void
  isLoading?: boolean
}
```

**Features:**
- Drag-and-drop area
- Click to browse
- File preview (name, size)
- Size validation
- Progress indicator during upload

---

#### 5. Resource Type Badge

**File:** `components/ResourceBadge.tsx`

**Props:**
```typescript
interface ResourceBadgeProps {
  type: ResourceType
  showIcon?: boolean
}
```

**Styling:**
- LINK: blue bg, link icon
- NOTE: green bg, document icon
- FILE: orange bg, file icon
- IMAGE: pink bg, image icon
- VIDEO: teal bg, video icon

---

#### 6. Tag Display

**File:** `components/TagList.tsx`

**Props:**
```typescript
interface TagListProps {
  tags: string[]
  onRemove?: (tag: string) => void // if editable
  editable?: boolean
}
```

---

## Data Flow & State Management

### Query Keys (TanStack Query)

```typescript
// From hooks/useProjects.ts
projectKeys.all              // ["projects"]
projectKeys.detail(id)       // ["projects", id]

// From hooks/useCategories.ts
categoryKeys.byProject(id)   // ["categories", id]

// From hooks/useResources.ts
resourceKeys.byProject(id, filters)  // ["resources", id, filters]
resourceKeys.detail(id)              // ["resources", "detail", id]
resourceKeys.search(id, q)           // ["resources", "search", id, q]
```

### Component State Patterns

```typescript
// Page component
const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
const [searchQuery, setSearchQuery] = useState("")
const [isAddResourceOpen, setIsAddResourceOpen] = useState(false)
const [editingResourceId, setEditingResourceId] = useState<string | null>(null)

// Query hooks
const { data: project, isLoading: projectLoading } = useProject(projectId)
const { data: categories, isLoading: categoriesLoading } = useCategories(projectId)
const { data: resourcesData, isLoading: resourcesLoading } = useResources(projectId, {
  categoryId: selectedCategory,
})

// Or search
const { data: searchResults, isLoading: searchLoading } = useSearchResources(
  projectId,
  searchQuery,
  searchQuery.length > 0
)

// Mutations
const createResourceMutation = useCreateResource(projectId)
const uploadResourceMutation = useUploadResource(projectId)
const updateResourceMutation = useUpdateResource(projectId)
const deleteResourceMutation = useDeleteResource(projectId)
```

---

## API Integration Details

### Request/Response Patterns

#### Create Link Resource
```typescript
// POST /api/resources
request {
  projectId: string
  title: string
  description: string
  type: "LINK"
  sourceUrl: string
  categoryIds: string[]
  tags: string[]
}

response {
  success: true
  data: Resource & {
    metadata: {
      pageTitle?: string
      pageDescription?: string
      image?: string
    }
  }
}
```

#### Create Note Resource
```typescript
// POST /api/resources
request {
  projectId: string
  title: string
  description: string
  type: "NOTE"
  content: string
  categoryIds: string[]
  tags: string[]
}

response {
  success: true
  data: Resource
}
```

#### Upload File/Image/Video
```typescript
// POST /api/resources (multipart/form-data)
const formData = new FormData()
formData.append("projectId", projectId)
formData.append("title", title)
formData.append("description", description)
formData.append("type", "FILE" | "IMAGE" | "VIDEO")
formData.append("file", file) // File object
formData.append("categoryIds", JSON.stringify([...]))
formData.append("tags", JSON.stringify([...]))

response {
  success: true
  data: Resource & {
    file: {
      storageKey: string
      fileName: string
      fileSize: number
      mimeType: string
    }
  }
}
```

#### Download File
```typescript
// GET /api/resources/:id/download
response {
  success: true
  data: {
    url: string // presigned S3 URL
    fileName: string
    mimeType: string
    expiresIn: number // seconds
  }
}

// Frontend should:
// 1. Fetch this URL
// 2. Create <a href={url} download={fileName}>
// 3. Click programmatically
// 4. URL expires in 1 hour, so safe to use immediately
```

#### Search
```typescript
// GET /api/projects/:id/search?q=opencode&categoryId=abc&type=LINK&page=1
response {
  success: true
  data: {
    resources: Resource[]
    query: string
    page: number
  }
}
```

---

## Error Handling

### API Errors

```typescript
interface ErrorResponse {
  success: false
  error: string
}

// HTTP status codes:
// 400 — Bad request (validation failure)
// 404 — Not found (resource doesn't exist)
// 409 — Conflict (e.g., duplicate category name)
// 422 — Unprocessable entity (Zod validation error)
// 500 — Server error

// Frontend should:
// 1. Catch errors from mutations/queries
// 2. Show toast with error message
// 3. Don't hide modals on error (let user retry)
```

---

## User Workflows

### Workflow 1: Create Project
1. User clicks "+ New Project" in sidebar
2. Modal opens with name & description fields
3. User enters details
4. Click "Create"
5. API: `POST /api/projects`
6. Modal closes, project added to list
7. Sidebar updates
8. Toast: "Project created successfully"

---

### Workflow 2: Add Link Resource
1. User clicks "+ Add Resource" in project view
2. Modal opens with type selector
3. User selects "Link"
4. Form shows: URL, Title (auto-fill), Description (auto-fill), Categories, Tags
5. User enters URL, form fetches metadata (title, description, image)
6. User optionally edits title/description
7. User selects categories and adds tags
8. Click "Save"
9. API: `POST /api/resources` with sourceUrl
10. Modal closes, resource appears in list
11. Toast: "Link saved successfully"

---

### Workflow 3: Upload File
1. User clicks "+ Add Resource"
2. Modal opens
3. User selects "File"
4. Form shows: file upload area, title (optional, defaults to filename), description, categories, tags
5. User drags file or clicks to browse
6. Selected file shown with name and size
7. User optionally edits title and adds description, categories, tags
8. Click "Upload"
9. API: `POST /api/resources` with multipart FormData and file
10. Progress bar shows upload progress
11. Modal closes when complete, resource appears in list
12. Toast: "File uploaded successfully"

---

### Workflow 4: Search Resources
1. User types in search bar
2. Input is debounced (300ms)
3. API: `GET /api/projects/:id/search?q=...`
4. Results update in real-time
5. User sees matching resources
6. User can click resource, edit, or delete
7. Search persists across category filter selection
8. Clear search to return to normal list

---

### Workflow 5: Filter by Category
1. User clicks category in left panel
2. Active category highlighted
3. Resource list filters to show only resources in that category
4. Count badge shows filtered count
5. Search still works within filtered results
6. Click "All resources" to clear filter

---

### Workflow 6: Delete Resource
1. User hovers resource card, clicks delete icon
2. Confirmation dialog opens
3. User confirms
4. API: `DELETE /api/resources/:id`
5. If resource has file, S3 object also deleted (backend)
6. Resource removed from list
7. Toast: "Resource deleted"

---

## Loading & Skeleton States

### Skeleton Components

```typescript
// components/skeletons/ResourceCardSkeleton.tsx
// Animated loading skeleton matching ResourceCard height/width

// components/skeletons/CategorySkeleton.tsx
// Animated skeleton for category items

// components/skeletons/ProjectCardSkeleton.tsx
// Animated skeleton for project cards
```

### Loading UI States

- Fetching projects: Show 3-4 project card skeletons
- Fetching resources: Show resource list skeletons
- Uploading file: Show progress bar in modal
- Searching: Debounce 300ms, show spinner in search bar
- Mutation loading: Disable buttons, show loading spinner

---

## Responsive Design

### Breakpoints

- **Mobile** (< 640px): Hide category panel, sidebar collapses to hamburger menu
- **Tablet** (640px - 1024px): Category panel visible but narrower
- **Desktop** (> 1024px): Full layout with all panels

### Mobile Layout

```
┌─────────────────────┐
│ [☰] Project > Search│
├─────────────────────┤
│                     │
│  Resources List     │
│                     │
│                     │
├─────────────────────┤
│ [+Add Resource]     │
└─────────────────────┘
```

---

## Success Criteria for Frontend

1. ✅ User can create project from landing page
2. ✅ User can view all projects on dashboard
3. ✅ User can select project and see empty state
4. ✅ User can add link resource (with metadata auto-fill)
5. ✅ User can add note resource
6. ✅ User can upload file/image/video with progress bar
7. ✅ User can see all resources in project
8. ✅ User can create categories and assign to resources
9. ✅ User can filter resources by category
10. ✅ User can search resources with debounce
11. ✅ User can edit resource (all fields)
12. ✅ User can delete resource with confirmation
13. ✅ User can download file with presigned URL
14. ✅ Error messages show as toasts
15. ✅ Loading states show skeletons
16. ✅ Responsive design works on mobile/tablet/desktop
17. ✅ No TypeScript errors

---

## Build Order Recommendation

1. **App layout & providers** — RootLayout, QueryClient, ToastProvider
2. **Projects page** — List all projects, project cards, create/edit/delete modals
3. **Sidebar** — Project navigation, responsive menu
4. **Project detail page scaffold** — Basic structure, params handling
5. **Category panel** — List categories, create/rename/delete, filtering
6. **Resource grid** — Display resources, cards with type badges
7. **Search bar** — Debounced search, results filtering
8. **Add resource modal** — Type selector, form for all 5 types
9. **File uploader** — Drag-and-drop, upload progress
10. **Edit resource modal** — Pre-fill form, handle updates
11. **Download functionality** — Presigned URL handling
12. **Error handling & toasts** — Global error boundary, API error toasts
13. **Responsive design** — Mobile breakpoints, hamburger menu
14. **Polish** — Skeletons, animations, accessibility

