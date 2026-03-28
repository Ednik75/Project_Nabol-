import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

import authRoutes from './routes/auth.routes';
import montureRoutes from './routes/monture.routes';
import commandeRoutes from './routes/commande.routes';
import ordonnanceRoutes from './routes/ordonnance.routes';
import assuranceRoutes from './routes/assurance.routes';
import notificationRoutes from './routes/notification.routes';
import userRoutes from './routes/user.routes';
import adminRoutes from './routes/admin.routes';
import paiementRoutes from './routes/paiement.routes';
import { errorHandler, notFound } from './middleware/error.middleware';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000').split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, callback) => {
    // Autoriser les apps mobiles (pas d'origine) et les origines configurées
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origine non autorisée: ${origin}`));
    }
  },
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Trop de requêtes, réessayez plus tard' });
app.use('/api', limiter);

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
app.use('/uploads', express.static(path.join(process.cwd(), uploadDir)));

app.use('/api/auth', authRoutes);
app.use('/api/montures', montureRoutes);
app.use('/api/commandes', commandeRoutes);
app.use('/api/ordonnances', ordonnanceRoutes);
app.use('/api/assurances', assuranceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/paiements', paiementRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'OK', timestamp: new Date().toISOString() }));

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));

export default app;
