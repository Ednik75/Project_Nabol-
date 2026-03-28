import { useNavigate } from 'react-router-dom';
import { Eye, Camera, FileText, Shield, ArrowRight, Star } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    { icon: Camera, title: 'Essai virtuel', desc: 'Essayez des montures en temps réel grâce à votre caméra et notre IA de détection faciale.' },
    { icon: FileText, title: 'Scan d\'ordonnance', desc: 'Prenez en photo votre ordonnance et nos algorithmes OCR extraient automatiquement vos données.' },
    { icon: Shield, title: 'Prise en charge assurance', desc: 'Renseignez votre mutuelle et obtenez automatiquement le calcul de votre remboursement.' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-7 h-7 text-primary-600" />
            <span className="font-bold text-xl">OptiView</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/login')} className="btn-secondary text-sm">Se connecter</button>
            <button onClick={() => navigate('/register')} className="btn-primary text-sm">Créer un compte</button>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 rounded-full px-4 py-2 text-sm font-medium mb-6">
          <Star className="w-4 h-4" /> Essai virtuel par intelligence artificielle
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight max-w-3xl mb-6">
          Trouvez vos lunettes parfaites <span className="text-primary-600">en ligne</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mb-10">
          Essayez virtuellement des centaines de montures depuis chez vous, scannez votre ordonnance et commandez en quelques clics.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <button onClick={() => navigate('/register')} className="btn-primary flex items-center gap-2 text-base px-8 py-3">
            Commencer gratuitement <ArrowRight className="w-5 h-5" />
          </button>
          <button onClick={() => navigate('/login')} className="btn-secondary text-base px-8 py-3">Voir le catalogue</button>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Pourquoi choisir OptiView ?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        © 2025 OptiView. Tous droits réservés.
      </footer>
    </div>
  );
}
