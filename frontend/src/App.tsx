import { Routes, Route } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RecipePage from './pages/RecipesPage'
import RecipeDetailPage from './pages/RecipeDetailPage'
import RecipeEditorPage from './pages/RecipeEditorPage'
import ProtectedLayout from './components/ProtectedLayout'
import MealPlansPage from './pages/MealPlansPage'
import MealPlanDetailPage from './pages/MealPlanDetailPage'
import ShoppingListPage from './pages/ShoppingListPage'


function App() {

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/recipes" element={<RecipePage />} />
        <Route path="/recipes/new" element={<RecipeEditorPage />} />
        <Route path="/recipes/:id/edit" element={<RecipeEditorPage />} />
        <Route path="/recipes/:id" element={<RecipeDetailPage />} />
        <Route path="/meal-plans" element={<MealPlansPage />} />
        <Route path="/meal-plans/:id" element={<MealPlanDetailPage />} />
        <Route path="/meal-plans/:id/shopping-list" element={<ShoppingListPage />} />
      </Route>
    </Routes>
  )
}

export default App
