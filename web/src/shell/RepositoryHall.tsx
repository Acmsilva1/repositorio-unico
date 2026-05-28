import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import './shell.css';

const modules = [
  {
    id: 'fluxos',
    path: '/fluxos',
    title: 'Repositório Aplicação',
    subtitle: 'Fluxogramas e arquitetura',
    description: 'Hall de visões, canvas React Flow e edição de painéis, módulos e integrações.',
    emoji: '🗺️',
    accent: '#38bdf8',
    accent2: '#22c55e'
  },
  {
    id: 'dax',
    path: '/dax',
    title: 'Biblioteca DAX',
    subtitle: 'Medidas, SQL e linhagem',
    description: 'Catálogo de medidas DAX com queries SQL vinculadas e highlights de linhagem.',
    emoji: '📐',
    accent: '#f59e0b',
    accent2: '#22d3ee'
  }
] as const;

export default function RepositoryHall() {
  const navigate = useNavigate();

  return (
    <div className="repository-hall">
      <section className="repository-hall__shell">
        <header className="repository-hall__header">
          <p className="repository-hall__eyebrow">Command center unificado</p>
          <h1>Repositório</h1>
          <p>Escolha o módulo para continuar. Cada área mantém a experiência original da aplicação.</p>
        </header>

        <div className="repository-hall__grid">
          {modules.map((module) => (
            <button
              key={module.id}
              type="button"
              className="repository-module-card"
              style={
                {
                  '--card-accent': module.accent,
                  '--card-accent-2': module.accent2
                } as CSSProperties
              }
              onClick={() => navigate(module.path)}
            >
              <span className="repository-module-card__orb" aria-hidden="true">
                {module.emoji}
              </span>
              <span className="repository-module-card__subtitle">{module.subtitle}</span>
              <strong className="repository-module-card__title">{module.title}</strong>
              <span className="repository-module-card__description">{module.description}</span>
              <span className="repository-module-card__cta">Abrir módulo →</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
