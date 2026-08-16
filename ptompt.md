You are a senior Angular architect, UI/UX designer, and frontend engineer.

Build a production-quality modern web application called:

"Open API Explorer"

The application should provide a beautiful, responsive interface for discovering, searching, filtering, viewing, and testing public APIs that:

- Require NO authentication
- Require NO API key
- Are free to use
- Prefer HTTPS
- Prefer CORS-enabled APIs
- Can be called directly from a browser when their usage policy allows it

IMPORTANT:

Do NOT simply copy the design of any existing admin template such as Vuexy.

Create an original, modern SaaS-style UI with excellent UX.

==================================================
TECHNOLOGY
==================================================

Use:

- Latest stable Angular
- Standalone Components
- Angular Signals
- Angular Router
- TypeScript strict mode
- RxJS where appropriate
- Tailwind CSS
- Angular CDK only when genuinely useful
- ESLint
- Prettier

Do NOT use Angular Material.

Do NOT use Bootstrap.

Do NOT use NgModules.

Build reusable UI components from scratch using Angular + Tailwind CSS.

Use modern Angular architecture and current Angular best practices.

==================================================
CORE PRODUCT
==================================================

The application is an:

"API Discovery + API Playground"

Users should be able to:

1. Browse public APIs
2. Search APIs
3. Filter APIs
4. View API details
5. Test APIs directly from the browser
6. View request configuration
7. View response data
8. Copy endpoints
9. Copy example code
10. Add APIs to favorites
11. View recently used APIs
12. Explore APIs by category
13. See whether an API supports CORS
14. See whether authentication is required
15. See whether an API requires an API key
16. See HTTPS availability
17. See rate-limit information when known
18. See usage notes
19. Open official documentation
20. See example requests and responses

==================================================
IMPORTANT API RULE
==================================================

Only include APIs that satisfy:

auth = No

AND

apiKeyRequired = false

Prefer:

HTTPS = true

AND

CORS = Yes

However, the data model must support:

- CORS = yes
- CORS = no
- CORS = unknown

Do not claim an API is browser-compatible unless its CORS behavior is known.

Do not expose API keys because this application should initially use APIs that require no API keys.

==================================================
INITIAL API CATALOG
==================================================

Create a local strongly typed API catalog.

Start with APIs such as:

Weather:
- Open-Meteo

Countries:
- REST Countries

Games:
- PokéAPI
- Open Trivia DB
- Deck of Cards API

Books:
- Open Library

Food:
- TheMealDB
- TheCocktailDB

Testing:
- JSONPlaceholder
- DummyJSON
- Random User

Entertainment:
- JokeAPI
- Quotable
- Advice Slip

Animals:
- Dog CEO
- Cat Facts

Currency:
- Frankfurter

Geocoding:
- Open-Meteo Geocoding
- Nominatim

Images:
- Lorem Picsum

Education:
- Universities API

Prediction/Data:
- Agify
- Genderize
- Nationalize

Location:
- Zippopotam

Weather:
- US National Weather Service

Environment:
- openSenseMap

The architecture MUST allow hundreds or thousands of APIs to be added later without changing the UI architecture.

Do not hardcode API-specific UI components everywhere.

Instead create a generic API definition system.

==================================================
DATA MODEL
==================================================

Create a strongly typed model similar to:

interface PublicApi {
  id: string;
  name: string;
  description: string;
  category: ApiCategory;

  baseUrl: string;

  auth: 'none' | 'apiKey' | 'oauth' | 'other';

  apiKeyRequired: boolean;

  https: boolean;

  cors: 'yes' | 'no' | 'unknown';

  documentationUrl?: string;

  websiteUrl?: string;

  sampleRequests: ApiRequest[];

  tags: string[];

  rateLimit?: string;

  pricing?: 'free' | 'freemium' | 'paid';

  browserCompatible?: boolean;

  responseType?: 'json' | 'text' | 'xml' | 'image' | 'binary';

  notes?: string[];

  featured?: boolean;
}

interface ApiRequest {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

  url: string;

  description?: string;

  queryParams?: ApiParameter[];

  headers?: ApiParameter[];

  body?: unknown;

  exampleResponse?: unknown;
}

==================================================
APPLICATION LAYOUT
==================================================

Create a professional application shell.

Desktop:

--------------------------------------------------
| Logo | Search | GitHub | Theme | Favorites    |
--------------------------------------------------
| Sidebar       | Main Content                    |
|               |                                 |
| Dashboard     |                                 |
| Explore APIs  |                                 |
| Categories    |                                 |
| Favorites     |                                 |
| Recent        |                                 |
| Playground    |                                 |
|               |                                 |
--------------------------------------------------

Mobile:

Use a responsive bottom navigation / drawer approach.

==================================================
SIDEBAR
==================================================

Create:

Overview

- Dashboard
- Explore APIs
- API Playground

Categories

- Weather
- Countries
- Geography
- Books
- Games
- Food
- Animals
- Entertainment
- Testing
- Education
- Currency
- Images
- Environment
- Other

My APIs

- Favorites
- Recently Viewed

==================================================
TOP NAVIGATION
==================================================

Include:

- Global search
- API count
- Favorites
- Theme toggle
- GitHub link
- User/settings menu if needed

The global search should support:

- API name
- description
- category
- tags

Use a command-palette style search experience.

Keyboard shortcut:

Ctrl + K

==================================================
DASHBOARD
==================================================

Create an attractive dashboard.

Show:

Total APIs

Free APIs

No-auth APIs

No API-key APIs

HTTPS APIs

CORS-enabled APIs

Categories

Featured APIs

Recently viewed APIs

Favorite APIs

Example statistics:

"124 APIs"

"100% No API Key"

"92% HTTPS"

"78% CORS Enabled"

Do NOT fake statistics in production.

Calculate statistics dynamically from the API catalog.

==================================================
API EXPLORER
==================================================

Create the main API discovery page.

Header:

"Explore Free APIs"

Subtitle:

"Discover public APIs that require no authentication or API keys."

Search bar:

"Search APIs..."

Filters:

Category

CORS

HTTPS

Response type

Browser compatible

Featured

Tags

Sort:

- Name
- Category
- Recently added
- Popular
- Featured

View modes:

- Grid
- List

==================================================
API CARD
==================================================

Create a reusable ApiCardComponent.

Each card should display:

API icon

API name

Short description

Category

Badges:

FREE

NO AUTH

NO API KEY

HTTPS

CORS

Response type

Tags

Actions:

View API

Try API

Favorite

Copy endpoint

Open documentation

Design should be compact, modern, and polished.

Use subtle hover animations.

==================================================
API DETAILS PAGE
==================================================

Route:

/apis/:id

Create a complete API details experience.

Header:

API icon

API name

Description

Category

Badges

Favorite button

Documentation button

Website button

Try API button

Then sections:

Overview

Authentication

Browser Support

Endpoints

Example Requests

Example Responses

Usage

Rate Limits

Notes

Documentation

==================================================
API PLAYGROUND
==================================================

This is the most important part.

Create:

/playground/:apiId

Build a Postman-like lightweight API tester.

Layout:

-----------------------------------------------------
| API name                                           |
-----------------------------------------------------
| Method | URL                               | Send |
-----------------------------------------------------
| Query Parameters                                  |
|                                                   |
-----------------------------------------------------
| Headers                                           |
|                                                   |
-----------------------------------------------------
| Request Body                                      |
-----------------------------------------------------
|                                                   |
-----------------------------------------------------
| Response                                          |
|                                                   |
-----------------------------------------------------

Method selector:

GET

POST

PUT

PATCH

DELETE

URL input

Query parameter editor

Headers editor

Request body editor

Send button

Reset button

Copy request

Response viewer

==================================================
REQUEST BUILDER
==================================================

Create reusable components:

RequestBuilderComponent

QueryParamsEditorComponent

HeadersEditorComponent

JsonEditorComponent

HttpMethodSelectorComponent

SendRequestButtonComponent

==================================================
RESPONSE VIEWER
==================================================

Create a beautiful response viewer.

Show:

Status code

Response time

Response size

Content type

Headers

Body

JSON formatting

Collapsible JSON nodes

Copy response

Download response

Raw response

Pretty response

For JSON responses, implement syntax highlighting.

For images:

Show image preview.

For text:

Show formatted text.

For XML:

Show formatted XML.

==================================================
ERROR HANDLING
==================================================

Handle:

CORS errors

Network errors

HTTP 400

HTTP 401

HTTP 403

HTTP 404

HTTP 429

HTTP 500

Timeout

Invalid JSON

Unsupported content type

Show friendly error messages.

Example:

"Unable to call this API from your browser. This may be caused by CORS restrictions."

Do not pretend every API can be called directly from Angular.

==================================================
API STATUS
==================================================

When the user opens an API, show:

Browser compatible

or

Browser access may be restricted

Use:

CORS

HTTPS

Known browser compatibility

to determine this.

==================================================
FAVORITES
==================================================

Implement favorites using localStorage initially.

Users should be able to:

Add favorite

Remove favorite

View favorites

Persist favorites after refresh.

Create:

FavoritesService

using Angular Signals.

==================================================
RECENTLY VIEWED
==================================================

Store recently viewed APIs.

Maximum:

20

Persist using localStorage.

Show:

API name

Category

Last viewed

==================================================
CATEGORY PAGE
==================================================

Route:

/categories/:category

Show:

Category title

Description

Number of APIs

API cards

Filters

Search

==================================================
GLOBAL SEARCH
==================================================

Implement fast client-side search.

Search across:

name

description

category

tags

endpoint

Use:

debounce

computed signals

efficient filtering

Highlight matching text.

==================================================
THEME & DESIGN SYSTEM
==================================================

The application MUST have a complete theme system.

Support these modes:

1. Light
2. Dark
3. System

The theme selector should be available in the top navigation.

Theme behavior:

- Light → always use light theme
- Dark → always use dark theme
- System → automatically follow OS/browser preference

Persist the user's selected theme using localStorage.

The theme must remain active after page refresh and route navigation.

==================================================
THEME ARCHITECTURE
==================================================

Do NOT hardcode colors throughout individual components.

Create a centralized theme/design-token system.

Use CSS variables combined with Tailwind CSS.

Define tokens for:

- Background
- Surface
- Surface elevated
- Surface muted
- Primary
- Secondary
- Accent
- Text primary
- Text secondary
- Text muted
- Border
- Divider
- Success
- Warning
- Error
- Info
- Code background
- Input background
- Sidebar background
- Navbar background
- Card background
- Hover background
- Focus ring

Example conceptual tokens:

--background
--foreground
--surface
--surface-elevated
--surface-muted
--primary
--primary-foreground
--border
--muted
--muted-foreground
--success
--warning
--error
--info

Components must consume these tokens instead of defining their own unrelated colors.

==================================================
LIGHT THEME
==================================================

Create a clean professional light theme.

Characteristics:

- Bright but not pure-white everywhere
- Excellent readability
- Subtle borders
- Soft surfaces
- Clear card hierarchy
- Comfortable contrast
- Developer/SaaS aesthetic

==================================================
DARK THEME
==================================================

Create a premium developer-focused dark theme.

Characteristics:

- Deep dark background
- Slightly lighter cards/surfaces
- Clear borders
- High-quality syntax highlighting
- Excellent contrast
- Comfortable text colors
- Avoid excessive pure black
- Avoid excessive glowing effects

The entire application must be redesigned correctly for dark mode.

Do NOT simply invert colors.

==================================================
SYSTEM THEME
==================================================

When "System" is selected:

Use:

prefers-color-scheme: dark

and

prefers-color-scheme: light

Reactively update the application when the operating-system theme changes.

==================================================
THEME SERVICE
==================================================

Create:

ThemeService

using Angular Signals.

Example responsibilities:

- currentTheme()
- setTheme()
- toggleTheme()
- detectSystemTheme()
- persistTheme()
- restoreTheme()

The service should expose reactive state.

Example conceptual API:

theme = signal<'light' | 'dark' | 'system'>('system');

resolvedTheme = computed(() =>
  ...
);

==================================================
THEME SELECTOR
==================================================

Create a reusable ThemeSelectorComponent.

Options:

☀ Light

🌙 Dark

◐ System

Do not use emoji as the actual UI icons.

Use the application's icon system.

The selector should work as:

- Dropdown on desktop
- Compact menu on mobile

==================================================
THEME TRANSITIONS
==================================================

Theme changes should feel smooth.

Use a subtle transition for:

- background
- color
- border-color
- surface

Do not animate every property.

Respect:

prefers-reduced-motion

==================================================
COMPONENT THEME SUPPORT
==================================================

EVERY component must support both light and dark themes.

Verify:

Sidebar
Navbar
Cards
API cards
Tables
Forms
Inputs
Dropdowns
Modals
Drawers
Tabs
Command palette
Code blocks
JSON viewer
Response viewer
Toast notifications
Loading skeletons
Error states
Empty states
Buttons
Badges
Tooltips
API playground
Request builder

Nothing should become unreadable or visually broken in dark mode.

==================================================
CODE / JSON VIEWER THEMES
==================================================

The API Playground must have a dedicated code-viewing theme.

Support readable syntax highlighting in:

Light mode

Dark mode

JSON keys
Strings
Numbers
Booleans
Null
Arrays
Objects

The JSON viewer should automatically adapt to the active application theme.

==================================================
THEME SETTINGS
==================================================

Create a dedicated appearance/settings area where the user can select:

Appearance

○ Light
○ Dark
○ System

Store the preference locally.

==================================================
NO HARDCODED THEME COLORS
==================================================

Avoid patterns such as:

bg-white everywhere

bg-black everywhere

text-black everywhere

text-white everywhere

Instead use semantic theme classes/tokens.

The UI must remain maintainable when introducing additional themes later.

==================================================
FUTURE THEME SUPPORT
==================================================

Architect the theme system so additional themes can be added later without rewriting components.

For example:

Light
Dark
System
Ocean
Midnight
High Contrast

Do not implement these extra themes now, but make the architecture extensible.

==================================================
THEME QA
==================================================

Before finishing the project:

1. Test every page in Light mode.
2. Test every page in Dark mode.
3. Test System mode.
4. Change OS theme while application is open.
5. Refresh the browser.
6. Navigate between routes.
7. Open the API Playground.
8. Open modals/dropdowns.
9. Test forms and inputs.
10. Test JSON/code viewer.
11. Test mobile layout.

There must be no:

- unreadable text
- invisible borders
- broken icons
- white flashes
- incorrect input backgrounds
- poor contrast
- hardcoded light-theme colors
- dark-theme components that remain white

==================================================
DESIGN SYSTEM
==================================================

Create reusable design primitives:

Button

IconButton

Badge

Card

Input

Select

Dropdown

Modal

Drawer

Tabs

Tooltip

Toast

Skeleton

EmptyState

ErrorState

Pagination

CommandPalette

CodeBlock

JsonViewer

DataTable

Breadcrumb

StatCard

==================================================
ICON SYSTEM
==================================================

Use a proper icon library that works well with Angular.

Do not use random Unicode characters as icons.

Icons should have:

- consistent size
- accessibility labels
- hover states

==================================================
ACCESSIBILITY
==================================================

Follow WCAG principles.

Implement:

Keyboard navigation

Focus states

ARIA labels

Semantic HTML

Screen-reader-friendly buttons

Accessible dialogs

Accessible dropdowns

Accessible tabs

==================================================
RESPONSIVE DESIGN
==================================================

Desktop

Tablet

Mobile

must all work properly.

Do not simply shrink the desktop layout.

Create appropriate mobile UX.

==================================================
PERFORMANCE
==================================================

Use:

Lazy-loaded routes

Signals

computed()

OnPush/change detection best practices

trackBy / @for tracking

Virtual scrolling only where useful

Avoid unnecessary subscriptions

Avoid unnecessary API calls

Debounce search

Cache API responses when appropriate

==================================================
ARCHITECTURE
==================================================

Use a scalable structure such as:

src/app/

├── core/
│   ├── models/
│   ├── services/
│   ├── guards/
│   ├── interceptors/
│   └── utils/

├── shared/
│   ├── components/
│   ├── directives/
│   ├── pipes/
│   └── ui/

├── features/
│   ├── dashboard/
│   ├── explorer/
│   ├── api-details/
│   ├── playground/
│   ├── categories/
│   ├── favorites/
│   └── recent/

├── layout/
│   ├── shell/
│   ├── sidebar/
│   ├── navbar/
│   └── footer/

└── data/
    └── public-apis.ts

Use feature-based architecture.

Avoid giant components.

Avoid giant services.

Keep components focused.

==================================================
SERVICES
==================================================

Create:

ApiCatalogService

ApiExplorerService

ApiExecutionService

FavoritesService

RecentApisService

SearchService

ThemeService

StorageService

NotificationService

==================================================
API EXECUTION
==================================================

Use Angular HttpClient.

Create a generic method:

executeRequest(request: ApiRequest): Observable<ApiResponse>

It should dynamically execute the selected API request.

Support:

GET

POST

PUT

PATCH

DELETE

Query parameters

Headers

JSON body

Timeout

Error handling

Response parsing

==================================================
SECURITY
==================================================

Never:

hardcode API keys

store secrets

send credentials unnecessarily

disable browser security

use unsafe eval()

execute arbitrary JavaScript from API responses

Never allow arbitrary user-provided URLs to bypass security protections without validation.

Create URL validation.

Only allow:

https://

and explicitly supported safe endpoints.

==================================================
API DATA
==================================================

Create a clean local catalog.

Do NOT scrape the GitHub README at runtime.

Keep API definitions in TypeScript or JSON.

Make the catalog easy to update.

Example:

public-apis.ts

export const PUBLIC_APIS: PublicApi[] = [
  {
    id: 'open-meteo',
    name: 'Open-Meteo',
    category: 'Weather',
    ...
  }
];

==================================================
EMPTY STATES
==================================================

Create beautiful empty states.

Examples:

No APIs found

No favorites yet

No recently viewed APIs

No results for your search

==================================================
LOADING STATES
==================================================

Use skeleton loaders.

Do not show blank screens while loading.

==================================================
ERROR STATES
==================================================

Create reusable ErrorStateComponent.

Provide:

Retry

Go back

Open documentation

==================================================
TOASTS
==================================================

Show toast notifications for:

Copied endpoint

Copied response

Added favorite

Removed favorite

Request successful

Request failed

==================================================
ANIMATIONS
==================================================

Use subtle professional animations.

Examples:

Card hover

Modal open

Drawer open

Toast

Page transition

Skeleton shimmer

Do not overuse animations.

Respect prefers-reduced-motion.

==================================================
NO BACKEND FOR PHASE 1
==================================================

Phase 1 must work completely without a backend.

Use:

local API catalog

localStorage

Angular HttpClient

direct public API requests

No authentication system.

No database.

No backend.

==================================================
FUTURE BACKEND READY
==================================================

However, design the architecture so a backend can later replace the local catalog.

For example:

ApiCatalogService

should hide whether data comes from:

Local JSON

REST API

Database

GitHub synchronization

Do not couple components directly to the data source.

==================================================
TESTING
==================================================

Create unit tests for:

ApiCatalogService

SearchService

FavoritesService

RecentApisService

ApiExecutionService

URL validation

Filtering

Sorting

==================================================
QUALITY REQUIREMENTS
==================================================

The final application must:

- Compile without errors
- Have no TypeScript errors
- Have no ESLint errors
- Have no broken routes
- Have no console errors
- Have responsive layouts
- Have working dark mode
- Have working search
- Have working filters
- Have working favorites
- Have working recently viewed
- Have working API execution
- Have working copy buttons
- Have working JSON viewer
- Have proper loading states
- Have proper error handling

Do not leave TODO placeholders.

Do not create fake buttons that do nothing.

Every visible action should either work or be intentionally disabled with an explanation.

==================================================
VISUAL QUALITY
==================================================

The UI should feel like a modern developer SaaS product.

Design inspiration can include:

- Linear
- Vercel
- Raycast
- GitHub
- Postman
- modern developer documentation websites

But do NOT copy any one product.

Create an original design.

Use:

clean spacing

rounded cards

subtle borders

professional typography

excellent dark mode

clear hierarchy

developer-friendly code blocks

beautiful JSON visualization

fast interactions

==================================================
FINAL RESULT
==================================================

Build the complete Angular application.

Do not only create the dashboard.

Implement:

Dashboard

API Explorer

Search

Filters

Categories

API Details

API Playground

Request Builder

Response Viewer

Favorites

Recently Viewed

Theme system

Responsive layout

Local persistence

Real API execution

Error handling

Loading states

Empty states

Documentation links

Copy functionality

Everything should be connected and functional.

Before finishing:

1. Run the application.
2. Verify all routes.
3. Verify the API playground with multiple APIs.
4. Test successful requests.
5. Test failed requests.
6. Test CORS failures.
7. Test mobile layout.
8. Test dark mode.
9. Test favorites persistence.
10. Test recently viewed persistence.
11. Fix all compile/lint errors.
12. Remove unused code.
13. Ensure the final project is clean and production-ready.

Do not stop after generating the UI.

Actually implement the complete working application.