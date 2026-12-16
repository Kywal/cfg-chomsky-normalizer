import { createVariable } from "../model/constructors";
import type { Variable, Variables } from "../model/types";

/** Returns the first unused name in the valid S_0, S_1, ... sequence.
 * @param variables - Names already declared in the grammar.
 * @returns A valid, unused variable name.
 */
export function generateVariableName(variables: Variables): Variable {
  let index = 0;
  while (variables.has(createVariable(`S_${index}`))) index++;
  return createVariable(`S_${index}`);
}
