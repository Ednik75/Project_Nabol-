#!/bin/bash

# Répertoire absolu du script (fonctionne peu importe d'où on le lance)
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "Démarrage d'OptiView depuis : $ROOT"

# Arrêter les anciens processus proprement
pkill -f "tsx watch src/app.ts" 2>/dev/null
pkill -f "vite" 2>/dev/null
sleep 1

# Libérer les ports au cas où
fuser -k 5000/tcp 2>/dev/null
fuser -k 3000/tcp 2>/dev/null
sleep 1

# Backend
cd "$ROOT/backend"
npm run dev &
BACKEND_PID=$!
echo "Backend démarré (PID $BACKEND_PID) -> http://localhost:5000"

sleep 3

# Frontend
cd "$ROOT/frontend"
npm run dev -- --host &
FRONTEND_PID=$!
echo "Frontend démarré (PID $FRONTEND_PID) -> http://localhost:3000"

echo ""
echo "OptiView est pret -> http://localhost:3000"
echo "Ctrl+C pour tout arreter."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Serveurs arretes.'" EXIT INT TERM
wait
