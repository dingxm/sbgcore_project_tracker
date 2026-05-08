#!/bin/bash

mkdir -p backend/app/{api/routes,core,db,models,schemas}
mkdir -p frontend/app/{login,components} frontend/lib

touch docker-compose.yml README.md .env.example .gitignore
touch backend/requirements.txt backend/Dockerfile
touch frontend/package.json frontend/Dockerfile
touch backend/app/main.py
touch backend/app/core/security.py
touch backend/app/models/{user.py,sample.py}
touch backend/app/api/routes/{auth.py,samples.py}
touch frontend/app/page.tsx
touch frontend/app/login/page.tsx
touch frontend/app/components/SampleTable.tsx
touch frontend/lib/api.ts

