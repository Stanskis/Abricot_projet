import CreateProjectButton from '@/components/buttons/CreateProjectButton';
import ProjetsList from '@/components/projetslist/ProjetsList';

export default function Projets() {
  return (
    <div className="flex flex-col items-center w-full px-4 sm:px-6 py-8 sm:py-12 min-h-screen bg-gray-50">
      <div className="max-w-6xl w-full">
        <section className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Mes projets
            </h1>
            <p className="text-gray-500 mt-1">Gérez vos projets</p>
          </div>
          <CreateProjectButton />
        </section>
        <ProjetsList />
      </div>
    </div>
  );
}
