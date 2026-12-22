import { createContext, useContext } from 'react';

export const FxContext = createContext({ full: false, toggle: () => {} });
export const useFx = () => useContext(FxContext);
