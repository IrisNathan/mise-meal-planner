import { Routes, Route } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RecipePage from './pages/RecipesPage'
import RecipeDetailPage from './pages/RecipeDetailPage'


function App() {

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/recipes" element={<RecipePage />} />
      <Route path="/recipes/:id" element={<RecipeDetailPage />} />
    </Routes>
  )
}

export default App
