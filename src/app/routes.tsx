import { Route, Routes } from 'react-router-dom'
import Index from '../screens/Index'
import TopicPage from '../screens/TopicPage'
import RaiiPage, { RaiiRedirect } from '../screens/RaiiCurriculum'
import PrimerPage, { PrimerRedirect } from '../screens/PrimerCurriculum'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/t/raii" element={<RaiiRedirect />} />
      <Route path="/t/raii/:page" element={<RaiiPage />} />
      <Route path="/t/reading-primer" element={<PrimerRedirect />} />
      <Route path="/t/reading-primer/:page" element={<PrimerPage />} />
      <Route path="/t/:slug" element={<TopicPage />} />
    </Routes>
  )
}
