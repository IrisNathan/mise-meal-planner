from dataclasses import dataclass

UNIT_CONVERSIONS: dict[str, tuple[str, float]] = {
    "tsp": ("tsp", 1),
    "teaspoon": ("tsp", 1),
    "tbsp": ("tsp", 3),
    "tablespoon": ("tsp", 3),
    "cup": ("tsp", 48),
    "cups": ("tsp", 48),
    "g": ("g", 1),
    "gram": ("g", 1),
    "grams": ("g", 1),
    "kg": ("g", 1000),
    "oz": ("g", 28.3495),
    "lb": ("g", 453.592),
}

def normalize_unit(unit: str) -> tuple[str, float]:
    key = unit.strip().lower()
    return UNIT_CONVERSIONS.get(key, (key, 1.0))

@dataclass
class ShoppingListEntry:
    ingredient_name: str
    unit: str
    quantity: float

def build_shopping_list(meal_plan) -> list[ShoppingListEntry]:
    totals: dict[tuple[str, str], float] = {}

    for entry in meal_plan.entries:
        recipe = entry.recipe
        scale = entry.servings_override / recipe.servings if entry.servings_override is not None else 1.0

        for ri in recipe.ingredients:
            canonical_unit, multiplier = normalize_unit(ri.unit)
            converted_quantity = ri.quantity * scale * multiplier
            key = (ri.ingredient.name.lower(), canonical_unit)
            totals[key] = totals.get(key, 0.0) + converted_quantity

    items = [
        ShoppingListEntry(ingredient_name=name, unit=unit, quantity=quantity)
        for (name, unit), quantity in totals.items()
    ]
    items.sort(key=lambda item: item.ingredient_name)
    return items