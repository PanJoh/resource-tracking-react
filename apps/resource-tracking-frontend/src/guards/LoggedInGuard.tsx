import type { ReactNode } from "react"
import { Guard } from "frontend-utils"
import { useAtom } from "jotai"
import { userAtomFacade } from "jotai-state"

export default function LoggedInGuard({element}: {element: ReactNode}) {
  const [loggedIn] = useAtom(userAtomFacade.loggedInAtom);
  return <Guard element={element} redirectPath='/login' logic={() => loggedIn} /> 
}
