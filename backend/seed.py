from datetime import date

from app.database import SessionLocal
from app.models import (
    Ingredient,
    MealPlan,
    MealPlanEntry,
    Recipe,
    RecipeIngredient,
    RecipeTag,
    Tag,
    User,
)


def seed():
    db = SessionLocal()
    try:
        # Users
        alice = User(email="alice@example.com", hashed_password="placeholder")
        bob = User(email="bob@example.com", hashed_password="placeholder")
        db.add_all([alice, bob])
        db.flush()  # assigns IDs without committing

        # Ingredients
        ingredients = {
            name: Ingredient(name=name, default_unit=unit)
            for name, unit in [
                ("flour", "cups"),
                ("sugar", "cups"),
                ("butter", "tbsp"),
                ("eggs", None),
                ("milk", "cups"),
                ("olive oil", "tbsp"),
                ("garlic", None),
                ("onion", None),
                ("tomato", None),
                ("chicken breast", "g"),
                ("pasta", "g"),
                ("salt", "tsp"),
                ("black pepper", "tsp"),
            ]
        }
        db.add_all(ingredients.values())
        db.flush()

        # Tags
        tags = {name: Tag(name=name) for name in ["italian", "quick", "baking", "dinner"]}
        db.add_all(tags.values())
        db.flush()

        # Recipes
        pasta = Recipe(
            owner_id=alice.id,
            title="Simple Tomato Pasta",
            description="A quick weeknight pasta.",
            servings=4,
            prep_minutes=10,
            cook_minutes=20,
            instructions="Boil pasta. Sauté garlic and tomatoes in olive oil. Combine.",
        )
        chicken = Recipe(
            owner_id=alice.id,
            title="Garlic Chicken",
            description="Pan-seared chicken with garlic butter.",
            servings=2,
            prep_minutes=10,
            cook_minutes=25,
            instructions="Season chicken. Sear in butter. Add garlic and baste.",
        )
        cake = Recipe(
            owner_id=bob.id,
            title="Vanilla Butter Cake",
            description="A simple classic cake.",
            servings=8,
            prep_minutes=20,
            cook_minutes=40,
            instructions="Cream butter and sugar. Add eggs and milk. Fold in flour. Bake at 350F.",
        )
        db.add_all([pasta, chicken, cake])
        db.flush()

        # RecipeIngredients
        db.add_all([
            RecipeIngredient(recipe_id=pasta.id, ingredient_id=ingredients["pasta"].id, quantity=400, unit="g"),
            RecipeIngredient(recipe_id=pasta.id, ingredient_id=ingredients["tomato"].id, quantity=3, unit="whole"),
            RecipeIngredient(recipe_id=pasta.id, ingredient_id=ingredients["garlic"].id, quantity=3, unit="cloves"),
            RecipeIngredient(recipe_id=pasta.id, ingredient_id=ingredients["olive oil"].id, quantity=3, unit="tbsp"),
            RecipeIngredient(recipe_id=pasta.id, ingredient_id=ingredients["salt"].id, quantity=1, unit="tsp"),

            RecipeIngredient(
                recipe_id=chicken.id, ingredient_id=ingredients["chicken breast"].id, quantity=500, unit="g"
            ),
            RecipeIngredient(recipe_id=chicken.id, ingredient_id=ingredients["butter"].id, quantity=3, unit="tbsp"),
            RecipeIngredient(recipe_id=chicken.id, ingredient_id=ingredients["garlic"].id, quantity=4, unit="cloves"),
            RecipeIngredient(recipe_id=chicken.id, ingredient_id=ingredients["salt"].id, quantity=1, unit="tsp"),
            RecipeIngredient(
                recipe_id=chicken.id, ingredient_id=ingredients["black pepper"].id, quantity=0.5, unit="tsp"
            ),

            RecipeIngredient(recipe_id=cake.id, ingredient_id=ingredients["flour"].id, quantity=2, unit="cups"),
            RecipeIngredient(recipe_id=cake.id, ingredient_id=ingredients["sugar"].id, quantity=1, unit="cups"),
            RecipeIngredient(recipe_id=cake.id, ingredient_id=ingredients["butter"].id, quantity=8, unit="tbsp"),
            RecipeIngredient(recipe_id=cake.id, ingredient_id=ingredients["eggs"].id, quantity=3, unit="whole"),
            RecipeIngredient(recipe_id=cake.id, ingredient_id=ingredients["milk"].id, quantity=0.5, unit="cups"),
        ])

        # RecipeTags
        db.add_all([
            RecipeTag(recipe_id=pasta.id, tag_id=tags["italian"].id),
            RecipeTag(recipe_id=pasta.id, tag_id=tags["quick"].id),
            RecipeTag(recipe_id=chicken.id, tag_id=tags["dinner"].id),
            RecipeTag(recipe_id=cake.id, tag_id=tags["baking"].id),
        ])

        # MealPlan
        plan = MealPlan(
            owner_id=alice.id,
            name="Week of Sep 1",
            start_date=date(2026, 9, 1),
            end_date=date(2026, 9, 7),
        )
        db.add(plan)
        db.flush()

        db.add_all([
            MealPlanEntry(
                meal_plan_id=plan.id, recipe_id=pasta.id, date=date(2026, 9, 1),
                meal_type="dinner", servings_override=None,
            ),
            MealPlanEntry(
                meal_plan_id=plan.id, recipe_id=chicken.id, date=date(2026, 9, 3),
                meal_type="dinner", servings_override=4.0,
            ),
            MealPlanEntry(
                meal_plan_id=plan.id, recipe_id=cake.id, date=date(2026, 9, 6),
                meal_type="breakfast", servings_override=None,
            ),
        ])

        db.commit()
        print("Seeded successfully.")
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed()
