import { Routes, Route } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RecipePage from './pages/RecipesPage'
import RecipeDetailPage from './pages/RecipeDetailPage'
import RecipeEditorPage from './pages/RecipeEditorPage'
import ProtectedLayout from './components/ProtectedLayout'


function App() {

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/recipes" element={<RecipePage />} />
        <Route path="/recipes/new" element={<RecipeEditorPage />} />
        <Route path="/recipes/:id/edit" element={<RecipeEditorPage />} />
        <Route path="/recipes/:id" element={<RecipeDetailPage />} />
      </Route>
    </Routes>
  )
}

export default App
