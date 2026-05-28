import { useNavigate } from 'react-router-dom';
import AplicacaoApp from './AplicacaoApp';
import './aplicacao.css';

export default function AplicacaoModule() {
  const navigate = useNavigate();

  return <AplicacaoApp onBackToRepository={() => navigate('/')} />;
}
