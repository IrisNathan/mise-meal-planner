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

DISPLAY_UNITS: dict[str, list[tuple[float, str, str]]] = {
    "tsp": [(48, "cup", "cups"), (3, "tbsp", "tbsp"), (1, "tsp", "tsp")],
    "g": [(1000, "kg", "kg"), (1, "g", "g")],
}

def normalize_unit(unit: str) -> tuple[str, float]:
    key = unit.strip().lower()
    return UNIT_CONVERSIONS.get(key, (key, 1.0))

def humanize(unit: str, quantity: float) -> tuple[str, float]:
    for factor, singular, plural in DISPLAY_UNITS.get(unit, [(1, unit, unit)]):
        if quantity >= factor / 2:
            converted = round(quantity / factor, 2)
            return (singular if converted == 1 else plural), converted
    return unit, round(quantity, 2)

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

    items = []
    for (name, unit), quantity in totals.items():
        display_unit, display_quantity = humanize(unit, quantity)
        items.append(ShoppingListEntry(ingredient_name=name, unit=display_unit, quantity=display_quantity))
    items.sort(key=lambda item: item.ingredient_name)
    return items