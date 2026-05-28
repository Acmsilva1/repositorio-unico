import { Navigate, Route, Routes } from 'react-router-dom';
import RepositoryHall from './shell/RepositoryHall';
import AplicacaoModule from './modules/aplicacao/AplicacaoModule';
import DaxModule from './modules/dax/DaxModule';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RepositoryHall />} />
      <Route path="/fluxos/*" element={<AplicacaoModule />} />
      <Route path="/dax/*" element={<DaxModule />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
