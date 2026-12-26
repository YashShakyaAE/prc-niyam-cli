#!/bin/bash
# Daily backup script
mkdir -p backups
cp -r .env backups/.env.
Date=$(date +%Y%m%d_%H%M%S)
tar -czf backups/database_$Date.tar.gz ./db/
console.log("Backup completed: $Date")