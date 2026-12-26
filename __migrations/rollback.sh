#!/bin/bash
# Rollback database to previous migration
npx prisma migrate reset --preview-feature
