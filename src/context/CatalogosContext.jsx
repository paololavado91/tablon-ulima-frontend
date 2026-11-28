import { createContext, useContext } from 'react';
import { useConsulta } from '../servicios/consultas';
const Contexto = createContext(null);
export function CatalogosProvider({ children }) {
  const consulta = useConsulta('/catalogos');
  return <Contexto.Provider value={consulta}>{children}</Contexto.Provider>;
}
export const useCatalogos = () => useContext(Contexto);
