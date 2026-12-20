# Vision

This is where Mise is going and how it gets built. `CLAUDE.md` has the day-to-day rules; this
explains the reasons behind them.

## Where it started

Mise began as a learning project: a recipe and meal planning app built to learn FastAPI,
SQLAlchemy, TypeScript and React end to end. That version works. It has auth, recipes, meal plans
and a shopping list computed from a plan, with tests and CI.

## Where it's going

The next phase adds AI features that solve real problems in the app:

- **Recipe import:** paste a link from a recipe site or Pinterest, or a photo of a recipe card,
  and get a draft recipe to review.
- **Nutrition per serving,** using USDA FoodData Central data.
- **Ingredient matching:** "yellow onion", "onions, diced" and "onion" are recognized as the same
  food, so shopping lists and nutrition come out right.
- **Plain-language search:** "What can I make with chicken thighs and spinach in under 30
  minutes?"
- **A meal-planning agent** that drafts a week of meals from a goal, such as "5 dinners, at least
  30 g protein each, nothing over 45 minutes", and checks its own draft against that goal.

Together these cover the main kinds of AI work in production software: structured extraction, a
retrieval pipeline, an agent with tools, and evaluations that measure how well each one works.

## How it gets built

The project is built the way more software is being built now. Agents write most of the code, and
the engineering skill goes into the work around the code:

- **Deciding what to build.** Every feature starts as a written spec. Bigger questions get a design
  session first, where the plan is questioned until it holds up, and the decisions are recorded
  as ADRs.
- **Agents build, separate agents review.** One agent implements a spec. Reviewer agents, each
  looking for one kind of problem (spec, security or tests), check the work without seeing the
  builder's reasoning.
- **Automated checks catch the easy problems.** Lint, type checks and tests run on every change,
  and `main` is protected, so nothing merges unless they pass.
- **A person makes the final call.** Iris reviews and merges every pull request.
- **The process improves itself.** Retrospectives after each milestone feed changes back into
  `CLAUDE.md` and the agents.

## Principles

1. **The LLM handles messy language; plain code handles math.** Parsing "2 cups chopped onion" is
   an LLM job. Converting it to grams and adding up nutrition is code with unit tests.
2. **Try the cheap, exact method first.** Most recipe sites already publish structured recipe data.
   Use it, and fall back to an LLM only when it's missing.
3. **AI output is validated, never trusted.** Every result must match a fixed schema, and anything
   uncertain is shown to the user instead of being guessed.
4. **People review before anything is saved.** Imported recipes open as drafts in the editor.
5. **Content from outside is data, not instructions.** A recipe page can't change what the model
   does.
6. **Measure it.** Each AI feature has a set of hand-checked examples, and results are reported
   as numbers, such as "ingredient matching is right 94% of the time", not impressions.
7. **Checking steps belong inside the app too.** The same pattern used to build Mise, one step
   checking another's work, is used in its features: a checker compares an imported recipe with
   its source, and the meal-planning agent's draft is checked against the user's goal.

## Roadmap

Work is tracked as GitHub issues in three milestones:

1. **Factory setup:** reviewer agents, automated checks, Claude review on pull requests, and a pilot
   run of the whole workflow on a small fix.
2. **Ingredient model:** link ingredients to USDA foods, convert quantities to grams, fix the
   shopping list, match ingredient names with embeddings (pgvector), and calculate nutrition.
3. **AI features:** recipe import, tags, plain-language search and the meal-planning agent.

The ingredient model comes before the larger AI features because almost everything depends on it.
It starts with a design session, not code.

## What success looks like

- Each AI feature works on real recipes and has measured accuracy.
- The workflow is documented in specs, ADRs and retrospectives, so the process can be inspected,
  not just the result.
- Someone reading the repo can see what was decided, why, and how well it worked.
