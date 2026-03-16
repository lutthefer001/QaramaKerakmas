import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import HeadshotGenerator from "@/pages/HeadshotGenerator"

export function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <HeadshotGenerator />
      <Toaster />
    </ThemeProvider>
  )
}

export default App
