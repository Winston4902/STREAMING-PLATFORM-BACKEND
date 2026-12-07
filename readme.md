# StreamIT Backend

StreamIT is a Node.js and Express backend for a video-sharing platform. It provides the foundation for user accounts, video metadata, watch history, media uploads, authentication tokens, and MongoDB persistence.

This project is based on the Hitesh Choudhary "Chai aur Code" backend series and is currently under active development.

## Features

- Express 5 REST API
- MongoDB and Mongoose integration
- User model with password hashing and JWT token helpers
- Video model with pagination support
- Multipart file uploads with Multer
- Cloudinary media upload support
- CORS and cookie parser middleware
- Centralized async and API response utilities
- Postman workspace structure

## Tech Stack

- Node.js
- Express
- MongoDB
- Mongoose
- bcrypt
- JSON Web Tokens
- Multer
- Cloudinary
- dotenv
- CORS

## Project Structure

```text
.
|-- public/
|   `-- temp/                 # Temporary uploaded files
|-- postman/                  # Postman workspace files
|-- src/
|   |-- controllers/          # Request handlers
|   |-- db/                   # MongoDB connection
|   |-- middlewares/          # Multer upload middleware
|   |-- models/               # Mongoose models
|   |-- routes/               # Express routes
|   |-- utils/                # Response, error, async, and Cloudinary helpers
|   |-- app.js                # Express application setup
|   |-- constants.js          # Shared application constants
|   `-- index.js              # Server entry point
|-- package.json
`-- readme.md
```

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB, local or hosted
- Cloudinary account

## Installation

Clone the repository and install dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```env
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017
CORS_ORIGIN=http://localhost:3000

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUDNAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Use long, randomly generated values for both token secrets.

## Running the Project

Start the development server:

```bash
npm run dev
```

The server listens on `PORT` or defaults to `8000`.

Base API URL:

```text
http://localhost:8000/api/v1
```

## API Routes

### Register a User

```http
POST /api/v1/users/register
Content-Type: multipart/form-data
```

| Field | Type | Required | Description |
|---|---|---:|---|
| `fullName` | text | yes | User's full name |
| `email` | text | yes | User's email address |
| `username` | text | yes | Unique username |
| `password` | text | yes | Account password |
| `avatar` | file | yes | Profile image |
| `coverImage` | file | no | Profile cover image |

Example with cURL:

```bash
curl -X POST http://localhost:8000/api/v1/users/register \
  -F "fullName=John Doe" \
  -F "email=john@example.com" \
  -F "username=johndoe" \
  -F "password=StrongPassword123" \
  -F "avatar=@/path/to/avatar.png" \
  -F "coverImage=@/path/to/cover.png"
```

> Registration route is currently scaffolded and is still being completed. Additional authentication and video routes will be added as development continues.

## Data Models

### User

Stores `username`, `email`, `FullName`, `avatar`, optional `CoverImage`, `watchHistory`, hashed `password`, and optional `RefreshToken`.

The model also provides:

- `isPasswordCorrect(password)`
- `generateAccessToken()`
- `generateRefreshToken()`

### Video

Stores `videoFile`, `thumbnail`, `title`, `description`, `duration`, `views`, `isPublished`, and `Owner`.

## Database Name

MongoDB connections append the database name from [src/constants.js](src/constants.js), which is currently:

```text
SreamIT
```

## Postman

The `postman/` directory is available for storing collections, environments, flows, mocks, specifications, and workspace globals.

## Development Notes

- Uploaded files are temporarily stored in `public/temp/` before Cloudinary processing.
- Cloudinary uploads use automatic resource type detection.
- The API response utility adds a `success` flag for responses whose status code is below 400.
- The database connection process exits if MongoDB cannot be reached.

## License

ISC
