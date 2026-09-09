import { Route, Routes } from 'react-router-dom'
import Index from '../screens/Index'
import { LegacyTopicRedirect, TopicCurriculumPage, TopicRedirect } from '../screens/TopicCurriculum'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/t/raii" element={<LegacyTopicRedirect slug="raii" />} />
      <Route path="/t/reading-primer" element={<LegacyTopicRedirect slug="reading-primer" />} />
      <Route path="/t/:slug" element={<TopicRedirect />} />
      <Route path="/t/:slug/:page" element={<TopicCurriculumPage />} />
    </Routes>
  )
}
