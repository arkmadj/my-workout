#!/bin/bash
# Seeds the `exercises` collection of the `db` database.
# mongorestore reads exercises.metadata.json (indexes/options) alongside the .bson.
# Re-running is safe: existing documents are skipped as duplicate keys.
set -e

mongorestore \
  --authenticationDatabase=admin \
  --uri "mongodb://mongoadmin:secret@mongodb" \
  --nsInclude "db.exercises" \
  /tmp/dump
