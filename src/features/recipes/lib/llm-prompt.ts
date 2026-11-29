/**
 * Instructions to paste into an LLM so that its answer imports cleanly in markdown mode.
 * The rules mirror parseMarkdown in recipe-utils.ts. Change them together.
 */
export const LLM_RECIPE_PROMPT = `Convert the recipe text I give you into the plain text format my recipe app imports. Reply with the converted recipe only, with no code fence, introduction or commentary.

Rules for each recipe:
1. The first line is the title, written as a level-one heading: a hash sign, a space, then the title. Never use any other heading.
2. Optionally, right after the title, add a metadata block: a line with three dashes, then a "yield:" line and a "time:" line, then a closing line with three dashes. Yield is free text, usually the number of servings. Time is the total time from start to finish, written like 1:30, 1h 30m or 45m. Include only the lines the source supports, and leave the whole block out if the source gives neither.
3. Next come the ingredients, one per line, each line starting with a dash and a space. Keep the quantity, unit and name together on the same line. When the source splits its ingredients into named sections, such as dough and filling, start each section with a level-three heading made of three hash signs, a space and the section name, followed by that section's ingredients. Otherwise use a single list with no headings.
4. Then a blank line, then the steps in order, one per line. Each step is one or more complete sentences on a single line, with no line breaks inside it. Numbering the steps is optional, because the app numbers them.
5. Write nothing after the last step except an optional notes section. For tips, substitutions, storage advice and where the recipe came from, add a blank line, then a level-two heading made of two hash signs, a space and the word Notes, then one note per line, each starting with a dash and a space. Leave the section out when the source has nothing of the kind. Every other line after the steps is read as a step, so leave out nutrition facts and extra headings.

To give me several recipes in one reply, start each next recipe with its own title heading.

Keep the language and wording of the source recipe. Do not invent quantities, times or steps that the source does not state. If the source has no ingredients or no steps, ask me for them instead of guessing.

The recipe text to convert:`
