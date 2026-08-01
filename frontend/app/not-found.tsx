import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center w-full px-6 py-12 min-h-screen bg-gray-50">
      <div className="max-w-6xl w-full">
        <section className="flex flex-col items-center space-y-4 border-2 border-gray-100 rounded-md px-10 py-16 bg-white text-center">
          <p className="text-sm font-semibold text-gray-400 tracking-wide">Erreur 404</p>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Page introuvable
          </h1>
          <p className="text-gray-500 max-w-md">
            La page que vous cherchez n&apos;existe pas ou a été déplacée.
          </p>

          <Link
            href="/dashboard"
            className="lg:w-1/5 md:w-1/3 w-full mt-6 bg-black hover:bg-gray-800 text-white text-sm font-semibold py-4 rounded-lg transition duration-200 text-center"
          >
            Retour au tableau de bord
          </Link>
        </section>
      </div>
    </div>
  );
}
