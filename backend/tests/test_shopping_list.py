from dataclasses import dataclass

from app.shopping_list import build_shopping_list, humanize


@dataclass
class FakeIngredient:
    name: str

@dataclass
class FakeRecipeIngredient:
    quantity: float
    unit: str
    ingredient: FakeIngredient

@dataclass
class FakeRecipe:
    servings: int
    ingredients: list

@dataclass
class FakeEntry:
    recipe: FakeRecipe
    servings_override: float | None

@dataclass
class FakeMealPlan:
    entries: list

def test_sums_matching_units():
    ingredient = FakeIngredient(name="flour")
    recipe = FakeRecipe(
        servings=4,
        ingredients=[FakeRecipeIngredient(2, "cup", ingredient)],
    )
    plan = FakeMealPlan(entries=[FakeEntry(recipe, None)])

    items = build_shopping_list(plan)

    assert items[0].ingredient_name == "flour"
    assert items[0].unit == "cups"
    assert items[0].quantity == 2

def test_servings_override():
    ingredient = FakeIngredient(name="garlic")
    recipe = FakeRecipe(
        servings=2,
        ingredients=[FakeRecipeIngredient(3, "cloves", ingredient)],
    )
    plan = FakeMealPlan(entries=[FakeEntry(recipe, servings_override=4)])

    items = build_shopping_list(plan)

    assert items[0].quantity == 6

def test_same_recipe_twice_sums_across_entries():
    ingredient = FakeIngredient(name="garlic")
    recipe = FakeRecipe(
        servings=4,
        ingredients=[FakeRecipeIngredient(2, "cloves", ingredient)]
    )
    plan = FakeMealPlan(entries=[FakeEntry(recipe, None), FakeEntry(recipe, None)])

    items = build_shopping_list(plan)

    assert len(items) == 1
    assert items[0].quantity == 4

def test_sums_across_different_but_convertible_units():
    ingredient = FakeIngredient(name="butter")
    tbsp_recipe = FakeRecipe(
        servings=1,
        ingredients=[FakeRecipeIngredient(1, "tbsp", ingredient)],
    )
    tsp_recipe = FakeRecipe(
        servings=1,
        ingredients=[FakeRecipeIngredient(1, "tsp", ingredient)],
    )

    plan = FakeMealPlan(entries=[FakeEntry(tbsp_recipe, None), FakeEntry(tsp_recipe, None)])

    items = build_shopping_list(plan)

    assert items[0].unit == "tbsp"
    assert items[0].quantity == 1.33

def test_uncovertible_units_stay_separate():
    ingredient = FakeIngredient(name="basil")
    bunch_recipe = FakeRecipe(
        servings=1,
        ingredients=[FakeRecipeIngredient(1, "bunch", ingredient)],
    )
    sprig_recipe = FakeRecipe(
        servings=1,
        ingredients=[FakeRecipeIngredient(2, "sprig", ingredient)],
    )
    plan = FakeMealPlan(entries=[FakeEntry(bunch_recipe, None), FakeEntry(sprig_recipe, None)])

    items = build_shopping_list(plan)

    basil_items = [item for item in items if item.ingredient_name == "basil"]
    assert len(basil_items) == 2
    assert {item.unit for item in basil_items} == {"bunch", "sprig"}

def test_humanize_promotes_at_halfway_threshold():
    unit, quantity = humanize("tsp", 24)
    assert unit == "cups"
    assert quantity == 0.5

def test_humanize_stays_below_threshold():
    unit, quantity = humanize("tsp", 23.9)
    assert unit == "tbsp"
    assert quantity == 7.97

def test_passthrough_unit_unaffected():
    ingredient = FakeIngredient(name="eggs")
    recipe = FakeRecipe(
        servings=1,
        ingredients=[FakeRecipeIngredient(3, "whole", ingredient)],
    )
    plan = FakeMealPlan(entries=[FakeEntry(recipe, None)])

    items = build_shopping_list(plan)

    assert items[0].unit == "whole"
    assert items[0].quantity == 3

def test_items_sorted_alphabetically():
    zucchini = FakeIngredient(name="zucchini")
    apple = FakeIngredient(name="apple")
    recipe = FakeRecipe(
        servings=1,
        ingredients=[
            FakeRecipeIngredient(1, "whole", zucchini),
            FakeRecipeIngredient(1, "whole", apple),
                     ],
    )
    plan = FakeMealPlan(entries=[FakeEntry(recipe, None)])

    items = build_shopping_list(plan)

    assert [item.ingredient_name for item in items] == ["apple", "zucchini"]
