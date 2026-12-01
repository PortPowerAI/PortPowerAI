import { createContext, useContext } from "react";

export const EditAccess = createContext(false);
export const useCanEditPort = () => useContext(EditAccess);
