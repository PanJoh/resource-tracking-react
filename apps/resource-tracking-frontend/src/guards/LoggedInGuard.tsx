import type { ReactNode } from "react"
import { Guard } from "frontend-utils"
import { useViewModel } from "@panjoh/react-inversify-view-models"
import { LoggedInGuardViewModelToken } from "../view-model-definitions"

function useLoggedInGuardViewModel() {
  return useViewModel(LoggedInGuardViewModelToken);
}

export default function LoggedInGuard({element}: {element: ReactNode}) {
  const { loggedIn } = useLoggedInGuardViewModel();
  return <Guard element={element} redirectPath='/login' logic={() => loggedIn} /> 
}
