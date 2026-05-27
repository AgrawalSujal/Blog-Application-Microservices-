# The Reading Retreat (Blog Microservices)

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-61dafb)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5.2.1-000000)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47a248)](https://www.mongodb.com/)
[![Postgres](https://img.shields.io/badge/Postgres-Database-4169e1)](https://www.postgresql.org/)

A full-stack blog platform built as a microservices system. It separates user identity, content creation, and content delivery into dedicated services to keep responsibilities clean and enable independent scaling. The frontend delivers a modern reading experience with search, filtering, rich-text authoring, and saved posts.

Problem statement: provide a clean, multi-service blog platform that supports Google-based authentication, rich content creation, and fast read performance via caching.

Key highlights:
- Three backend services (user, author, blog) with clear boundaries.
- Rich-text editor for authoring content and image uploads via Cloudinary.
- Redis-backed caching for blog reads with cache invalidation hooks.

# Architecture Overview

## Project structure
- Frontend (Next.js App Router) in frontend.
- Backend microservices in services:
  - user: authentication and profile data (MongoDB).
  - author: create/update/delete blogs (Postgres + Cloudinary) and publish cache invalidation.
  - blog: read APIs for blogs/comments/saved, Redis caching, and user enrichment.

## App flow
- User logs in with Google from the frontend.
- User service exchanges the auth code with Google, issues a JWT, and returns user data.
- Frontend stores the JWT in a cookie and sends it as a Bearer token for protected routes.
- Author service creates or edits blog posts and uploads images to Cloudinary.
- Blog service serves read endpoints and uses Redis caching for list and detail queries.

## Important modules
- Auth middleware in each service validates JWTs and injects user into the request.
- Shared Postgres schema (blogs, comments, savedblogs) created on author startup.
- Blog service resolves author details by calling the user service when needed.

# Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| Backend | Express 5, TypeScript, Axios |
| Database | MongoDB (users), Postgres (blogs/comments/saved) |
| Authentication | Google OAuth (auth-code), JWT |
| State Management | React Context + cookies |
| APIs | REST over HTTP, JSON |
| Caching | Redis (Upstash compatible) |
| Messaging | RabbitMQ for cache invalidation |
| Media | Cloudinary for image uploads |
| Dev Tools | ESLint, nodemon, concurrently |

# Features
- Google OAuth login and JWT session handling.
- User profile fetch and update endpoints.
- Blog listing with search and category filtering.
- Single blog view with author info enrichment.
- Comment add/list/delete for authenticated users.
- Save/unsave blogs for authenticated users.
- Rich-text authoring with Jodit editor.
- Image upload for blog cover images (Cloudinary).
- Redis-backed caching for blogs and single blog detail.

# Folder Structure

```
blog-app/
  frontend/
    src/
      app/
        blogs/           # Blog list pages and layout
        blog/            # Blog detail, create, edit, saved
        login/           # Google login page
      components/        # Reusable UI components
      context/           # AppContext (auth, blogs, saved state)
      lib/               # Shared utilities
  services/
    user/                # Auth + profile service (MongoDB)
    author/              # Blog write service (Postgres + Cloudinary)
    blog/                # Blog read service (Postgres + Redis)
```

# Installation Guide

## 1) Clone
```
git clone <your-repo-url>
cd blog-app
```

## 2) Install dependencies
```
cd frontend
npm install

cd ../services/user
npm install

cd ../author
npm install

cd ../blog
npm install
```

## 3) Environment setup
Create .env files in each service directory using the variables listed below.

## 4) Run in development (4 terminals)
```
# frontend
cd frontend
npm run dev

# user service
cd ../services/user
npm run dev

# author service
cd ../services/author
npm run dev

# blog service
cd ../services/blog
npm run dev
```

## 5) Production build
```
# frontend
cd frontend
npm run build
npm run start

# services (example)
cd ../services/user
npm run build
npm run start
```

# Environment Variables

Do not commit real secrets. Use the keys below as a reference.

## services/user/.env
| Variable | Purpose |
| --- | --- |
| PORT | Service port (default 5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | JWT signing secret |
| JWT_EXPIRES_IN | JWT TTL (e.g. 1d) |
| CLOUD_NAME | Cloudinary cloud name |
| CLOUD_API_KEY | Cloudinary API key |
| CLOUD_API_SECRET | Cloudinary API secret |
| OAUTH_CLIENT_ID | Google OAuth client ID |
| OAUTH_CLIENT_SECRET | Google OAuth client secret |

## services/author/.env
| Variable | Purpose |
| --- | --- |
| PORT | Service port (default 5001) |
| DB_URL | Postgres connection string (Neon compatible) |
| JWT_SECRET | JWT signing secret |
| JWT_EXPIRES_IN | JWT TTL (e.g. 1d) |
| CLOUD_NAME | Cloudinary cloud name |
| CLOUD_API_KEY | Cloudinary API key |
| CLOUD_API_SECRET | Cloudinary API secret |

## services/blog/.env
| Variable | Purpose |
| --- | --- |
| PORT | Service port (default 5002) |
| DB_URL | Postgres connection string |
| REDIS_URL | Redis connection string |
| JWT_SECRET | JWT signing secret |
| JWT_TOKEN | Alternate JWT secret fallback |
| USER_SERVICE | Base URL for user service |
| RABBITMQ_HOST | RabbitMQ host |
| RABBITMQ_USER | RabbitMQ username |
| RABBITMQ_PASSWORD | RabbitMQ password |
| CLOUD_NAME | Cloudinary cloud name |
| CLOUD_API_KEY | Cloudinary API key |
| CLOUD_API_SECRET | Cloudinary API secret |

# API Documentation

Base URLs:
- user service: http://localhost:5000
- author service: http://localhost:5001
- blog service: http://localhost:5002

## user service
| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/v1/login | Google auth code exchange, returns JWT and user |
| GET | /api/v1/me | Get current user (JWT required) |
| GET | /api/v1/user/:id | Get public user profile |
| POST | /api/v1/user/update | Update profile fields (JWT required) |
| POST | /api/v1/user/update/profile | Update profile image (JWT + file upload) |

## author service
| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/v1/blog/new | Create blog post (JWT + file upload) |
| POST | /api/v1/blog/:id | Update blog post (JWT + optional image) |
| DELETE | /api/v1/blog/:id | Delete blog post (JWT) |

## blog service
| Method | Route | Purpose |
| --- | --- | --- |
| GET | /api/v1/blog/all | List blogs with optional searchQuery and category |
| GET | /api/v1/blog/:id | Get blog with author info |
| POST | /api/v1/comment/:id | Add comment to blog (JWT) |
| GET | /api/v1/comment/:id | List comments for blog |
| DELETE | /api/v1/comment/:commentid | Delete comment (JWT) |
| POST | /api/v1/save/:blogid | Save or unsave a blog (JWT) |
| GET | /api/v1/blog/saved/all | Get saved blog IDs (JWT) |

# Authentication Flow

1) Frontend triggers Google OAuth login and receives an auth code.
2) user service exchanges the auth code for Google user info and signs a JWT.
3) Frontend stores the JWT in a cookie named token.
4) Protected requests include Authorization: Bearer <token>.
5) Each service validates the JWT and attaches the user to the request.

# Database Models

## MongoDB (user service)
User model:
- name, email, image (required)
- instagram, facebook, linkedin, bio (optional)
- timestamps enabled

## Postgres (author/blog services)
Tables are initialized on author service startup:
- blogs: title, description, blogcontent, image, category, author, create_at
- comments: comment, userid, username, blogid, create_at
- savedblogs: userid, blogid, create_at


# Future Improvements
- Wire the blog service RabbitMQ consumer into the server startup and align queue naming with the author service publisher.
- Move service base URLs and OAuth client ID into frontend environment variables.
- Add dedicated profile pages and edit UI on the frontend.
- Add tests (unit + integration) for each service.
- Add rate limiting and request validation.


# Contributing

Pull requests are welcome. Please open an issue to discuss significant changes.

# License

MIT 

# Author

Sujal Agrawal
