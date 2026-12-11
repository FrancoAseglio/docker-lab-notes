#!/usr/bin/env sh
# Session 10: create the passwords as files in secrets/ (gitignored).
# Existing files are kept, so running it twice changes nothing.
set -eu
cd "$(dirname "$0")"
mkdir -p secrets
for name in mongo_root_password mongo_app_password; do
  if [ ! -f "secrets/$name" ]; then
    openssl rand -base64 24 | tr -d '/+=' > "secrets/$name"
    echo "created secrets/$name"
  fi
done
chmod 600 secrets/*
