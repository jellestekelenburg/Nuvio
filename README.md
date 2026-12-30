# Nuvio

A personal cloud file manager built with Laravel, Vue and Inertia. Nuvio explores the deceptively difficult engineering behind an ordinary file browser: organizing a tree of files, moving whole folders, handling large uploads, and keeping storage usage consistent when multiple operations happen at once.

[Live demo](https://nuvio-production-4iz7fa.laravel.cloud/) · [Portfolio and project story](https://jellestek.com/projects/nuvio)

## What works

- Authenticated file and folder browsing, creation, renaming, moving and downloads.
- Trash, restoring files and queued permanent deletion.
- Upload planning: small files are grouped into requests to Laravel; larger files use signed S3 multipart URLs. The server verifies the completed object before registering it in the file tree.
- Nested folder trees, per-user storage accounting, cached listings, and realtime storage updates with Laravel Reverb.
- Laravel Fortify authentication, email verification, password reset and authenticator-based two-factor authentication.

This is a personal engineering project, not a fully featured Dropbox replacement. Sharing, version history and collaboration remain future work.

## Stack

Laravel 13, PHP 8.4.1+ (CI on PHP 8.4 and 8.5), Inertia 2, Vue 3, TypeScript, Tailwind CSS, Vite, AWS S3 or local storage for small-file development. Laravel Sail provides a PHP 8.5, MySQL and Redis development environment.

## Local development

Use PHP 8.4.1 or later with Composer, SQLite, Redis and the standard Laravel extensions (including ZIP and phpredis). Node.js 24 and npm are used in CI. Redis is required for tagged file-list caches and cross-request upload plans; a database cache is not a drop-in replacement.

```bash
git clone https://github.com/jellestekelenburg/Nuvio.git
cd Nuvio
composer install
npm ci
cp .env.example .env
touch database/database.sqlite
php artisan key:generate
```

For a lightweight local session, start Redis locally and configure `.env` before migrating:

```dotenv
APP_NAME=Nuvio
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=sqlite
CACHE_STORE=redis
REDIS_HOST=127.0.0.1
SESSION_DRIVER=database
QUEUE_CONNECTION=database
DB_QUEUE_RETRY_AFTER=360
BROADCAST_CONNECTION=log
FILESYSTEM_DISK=local
MAIL_MAILER=log
```

```bash
php artisan migrate
php artisan storage:link
npm run build
php artisan serve
```

For hot reload, run `npm run dev` in a separate terminal. Laravel Wayfinder generates the TypeScript route helpers during the Vite build. Local registration and verification mail are written to the application log. Do not seed demo users or enable debug mode on a public deployment.

### Full storage and background processing

- Actual multipart uploads require an S3-compatible bucket configured through the `s3` disk (`FILESYSTEM_DISK=s3`, region, bucket and authorized credentials). Configure bucket CORS for the application origin and expose `ETag` for browser multipart requests. Use private objects and least-privilege storage credentials. Never commit secrets.
- A tag-capable Redis cache must be shared between application instances, because tagged file listings, upload plans and tree mutation locks need consistent state. Laravel’s database cache does not support tags. Use an array cache only for isolated tests, not for normal multi-request uploads. Sail users should configure `DB_CONNECTION=mysql`, `DB_HOST=mysql` and the matching database credentials; `CACHE_STORE=redis`, `REDIS_HOST=redis`, with the PHP Redis extension. Once configured, `./vendor/bin/sail up -d` starts the services.
- Permanent deletion is asynchronous. Run a queue worker for database/Redis queues; requests can mark files for deletion without actually removing storage objects until a worker processes the job. Keep the queue retry-after longer than the longest job timeout (the deletion job can run for 300 seconds; for example, set `DB_QUEUE_RETRY_AFTER=360` for database queues or `REDIS_QUEUE_RETRY_AFTER=360` for Redis queues).
- Reverb delivers realtime storage usage updates. Configure `REVERB_*` and matching `VITE_REVERB_*` variables, set `BROADCAST_CONNECTION=reverb`, and run Reverb and a queue worker for realtime delivery. Rebuild the frontend after changing public Vite configuration. A lightweight deployment without Reverb does not receive realtime storage updates.
- Enable Laravel's scheduler for temporary-file cleanup. For a real deployment, keep `APP_DEBUG=false`, use persistent storage and a real mail transport, and do not expose development tools. The public demo is separately deployed by the maintainer; these instructions do not provision cloud resources.

## Quality checks

```bash
composer validate --strict --no-check-publish
composer audit --locked --abandoned=fail
npm audit --audit-level=high
composer test:lint
vendor/bin/phpstan analyse --no-progress --memory-limit=768M
npm run format:check
npx eslint .
npm run build
npx vue-tsc --noEmit
php artisan test
```

Tests use an isolated in-memory SQLite database, array cache and local/fake storage where appropriate. Real S3 multipart transfers require separate integration testing with a dedicated non-production bucket. Commit both dependency lockfiles and run the checks against each PR; changes are reviewed on the `development` branch before release to `main`.

## Author

**Jelle Stekelenburg** · [Portfolio](https://jellestek.com/) · [GitHub](https://github.com/jellestekelenburg) · [LinkedIn](https://www.linkedin.com/in/jelle-stekelenburg/)
