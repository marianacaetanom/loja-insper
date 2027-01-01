#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077
export MONGO_URI=mongodb://127.0.0.1:27017
export MONGO_DBNAME=loja
if ! .venv/bin/python -c 'from pymongo import MongoClient; MongoClient("127.0.0.1", serverSelectionTimeoutMS=1500).admin.command("ping")' 2>/dev/null; then
  mkdir -p instance/db
  mongo=instance/mongod
  if [ ! -x "$mongo" ]; then mongo=mongod; fi
  "$mongo" --dbpath "$PWD/instance/db" --bind_ip 127.0.0.1 --nounixsocket --logpath "$PWD/instance/mongo.log" --fork
fi
exec .venv/bin/python -m flask --app servidor run --host 127.0.0.1 --port 5000
